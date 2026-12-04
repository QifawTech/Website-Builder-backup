import os
import json
import re
import html
from urllib.parse import quote
from jinja2 import Environment, FileSystemLoader, Template

TEMPLATES_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "templates")
env = Environment(loader=FileSystemLoader(TEMPLATES_DIR))

DEFAULT_HTML_TEMPLATE = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="{{ favicon_url }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{ title }}</title>
    <link rel="stylesheet" crossorigin href="{{ uploads_base }}/templates/{{ template_slug }}/assets/index.css">
  </head>
  <body>
    <div id="root"></div>
    <script>
      window.__SITE_DATA__ = {{ form_data | tojson | safe }};
      window.__UPLOADS_BASE__ = "{{ uploads_base }}";
      window.__SITE_USERNAME__ = {{ username | tojson | safe }};
    </script>
    <script type="module" crossorigin src="{{ uploads_base }}/templates/{{ template_slug }}/assets/index.js"></script>
  </body>
</html>"""

CATEGORY_KEYWORD_MAP = (
    (("gym",), "gym"),
    (("medical",), "medical"),
    (("salon", "spa"), "salon"),
    (("photography", "photo"), "photography"),
    (("real", "estate"), "real-estate"),
    (("education", "edu"), "education"),
    (("portfolio",), "portfolio"),
)


def _extract_template_version(name):
    """Extract a 2-digit template variant suffix (e.g. '02' from 'gym-02' or 'Gym V2')."""
    match = re.search(r'(?:template[\s_-]*|[\s_-]v?|v)(\d{1,2})$', name)
    if not match:
        match = re.search(r'\b(?:template|v)\s*(\d{1,2})\b', name)
    if match:
        return f"{int(match.group(1)):02d}"
    return "01"


def normalize_template_name(template_name):
    """
    Standardizes any template name string into its category-version slug folder
    (e.g. 'gym-01', 'gym-02', 'medical-02', 'real-estate-02').
    """
    if not template_name:
        return "portfolio-01"
    name = str(template_name).lower().strip()

    # Preserve exact existing folder slug inside backend/templates/ if present.
    safe_slug = re.sub(r'[\s_]+', '-', name)
    if re.fullmatch(r'[a-z0-9-]+', safe_slug) and os.path.isdir(os.path.join(TEMPLATES_DIR, safe_slug)):
        return safe_slug

    version = _extract_template_version(name)
    for keywords, slug in CATEGORY_KEYWORD_MAP:
        if any(kw in name for kw in keywords):
            return f"{slug}-{version}"

    return name.replace(" template ", "-").replace(" ", "-")

# ✅ 1. Ithu dhaan pudhu function (Image paths ah automatic ah fix pannum)
def fix_paths(data, cloudfront_url):
    if isinstance(data, dict):
        return {k: fix_paths(v, cloudfront_url) for k, v in data.items()}
    elif isinstance(data, list):
        return [fix_paths(i, cloudfront_url) for i in data]
    elif isinstance(data, str):
        # Full URL ah irundha, adha appadiye vidurom
        if data.startswith("http"):
            return data
        # /uploads/ la aarambikkura path ah CloudFront URL ku maathurom
        elif data.startswith("/uploads/"):
            return f"{cloudfront_url}{data}"
        # Vera edhavadhu relative path ah irundha (/assets/ etc.), adhayum maathurom
        elif data.startswith("/") and not data.startswith("//"):
            return f"{cloudfront_url}{data}"
        # ✅ 3. Just filename (e.g., image.jpg) ah irundha, uploads/ sethurom
        elif "." in data and not data.startswith("/") and len(data) < 100:
            if data.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif')):
                return f"{cloudfront_url}/uploads/{data}"
    return data

def _build_monogram_favicon(title):
    """Build a crisp inline SVG data-URI favicon when no logo image was uploaded."""
    initials = "".join(part[0] for part in str(title or "N").split() if part)[:2].upper() or "N"
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
        '<stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/>'
        '</linearGradient></defs>'
        '<rect width="64" height="64" rx="16" fill="url(#g)"/>'
        f'<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" '
        'fill="#ffffff" font-family="Arial,sans-serif" font-weight="700" font-size="28">'
        f'{html.escape(initials)}</text></svg>'
    )
    return f"data:image/svg+xml,{quote(svg)}"


def _inject_head_branding(html_output, title, favicon_url, cloudfront_base="", template_slug=""):
    """Rewrite relative Vite asset paths to CloudFront and inject <title> + <link rel='icon'>."""
    if cloudfront_base and template_slug:
        base = cloudfront_base.rstrip("/")
        html_output = re.sub(
            r'((?:src|href)=["\'])\.?/assets/([^"\']+)(["\'])',
            rf'\1{base}/templates/{template_slug}/assets/\2\3',
            html_output,
        )

    safe_title = html.escape(str(title))
    safe_favicon = html.escape(str(favicon_url), quote=True)
    icon_tag = f'<link rel="icon" href="{safe_favicon}" />'

    if re.search(r"<title>.*?</title>", html_output, flags=re.IGNORECASE | re.DOTALL):
        html_output = re.sub(
            r"<title>.*?</title>",
            f"<title>{safe_title}</title>",
            html_output,
            count=1,
            flags=re.IGNORECASE | re.DOTALL,
        )
    elif "</head>" in html_output:
        html_output = html_output.replace("</head>", f"  <title>{safe_title}</title>\n</head>", 1)

    icon_pattern = r'<link\b[^>]*rel=["\'](?:shortcut\s+)?icon["\'][^>]*>'
    if re.search(icon_pattern, html_output, flags=re.IGNORECASE):
        html_output = re.sub(icon_pattern, icon_tag, html_output, count=1, flags=re.IGNORECASE)
    elif "</head>" in html_output:
        html_output = html_output.replace("</head>", f"  {icon_tag}\n</head>", 1)

    return html_output


def render_template(template_name, form_data, cloudfront_base, username=None):
    # ✅ Form data empty ah irundhalum handle pannum
    if not form_data:
        form_data = {}

    clean_name = normalize_template_name(template_name)
    template_path = f"{clean_name}/dist/index.html"

    # ✅ 2. Ippo namma fix_paths function ah use panni ellam paths ah correct aakkrom
    fixed_data = fix_paths(form_data, cloudfront_base)

    # Images list ah thaniya edukkurom (template la loop panna)
    images = fixed_data.get("images", [])
    resolved_username = (username or fixed_data.get("username") or "").strip()
    title = (
        resolved_username
        or fixed_data.get("gym_name")
        or fixed_data.get("clinic_name")
        or fixed_data.get("company_name")
        or fixed_data.get("salon_name")
        or fixed_data.get("institute_name")
        or fixed_data.get("studio_name")
        or fixed_data.get("photographer_name")
        or fixed_data.get("full_name")
        or "Website"
    )
    favicon_url = (
        fixed_data.get("logo")
        or fixed_data.get("profile_image")
        or _build_monogram_favicon(title)
    )

    new_site_data_json = json.dumps(fixed_data)
    username_json = json.dumps(resolved_username)
    site_data_pattern = r'window\.__SITE_DATA__\s*=\s*\{.*?\};'

    try:
        template = env.get_template(template_path)
        html_output = template.render(
            **fixed_data,
            form_data=fixed_data,
            images=images,
            uploads_base=cloudfront_base,
            template_slug=clean_name,
            title=title,
            favicon_url=favicon_url,
            username=resolved_username,
        )
        if "window.__SITE_DATA__" in html_output:
            # Overwrite any hardcoded or previously baked SITE_DATA in the template file
            html_output = re.sub(site_data_pattern, f'window.__SITE_DATA__ = {new_site_data_json};', html_output, flags=re.DOTALL)
            if "window.__SITE_USERNAME__" not in html_output:
                html_output = html_output.replace(
                    "window.__SITE_DATA__",
                    f"window.__SITE_USERNAME__ = {username_json}; window.__SITE_DATA__",
                    1,
                )
        else:
            data_script = (
                f'<script>window.__SITE_DATA__ = {new_site_data_json}; '
                f'window.__UPLOADS_BASE__ = "{cloudfront_base}"; '
                f'window.__SITE_USERNAME__ = {username_json};</script>'
            )
            html_output = html_output.replace("</body>", f"{data_script}</body>")
        return _inject_head_branding(
            html_output,
            title,
            favicon_url,
            cloudfront_base=cloudfront_base,
            template_slug=clean_name,
        )
    except Exception:
        # Fallback to universal template with CloudFront assets
        fallback = Template(DEFAULT_HTML_TEMPLATE)
        return fallback.render(
            **fixed_data,
            form_data=fixed_data,
            images=images,
            uploads_base=cloudfront_base,
            template_slug=clean_name,
            title=title,
            favicon_url=favicon_url,
            username=resolved_username,
        )
