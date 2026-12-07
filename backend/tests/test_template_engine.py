import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from utils.template_engine import (
    _inject_head_branding,
    normalize_template_name,
    render_template,
)


class TestNormalizeTemplateName(unittest.TestCase):
    def test_legacy_v1_names_preserved(self):
        cases = {
            None: "portfolio-01",
            "": "portfolio-01",
            "gym": "gym-01",
            "gym-01": "gym-01",
            "Gym Template 01": "gym-01",
            "Medical & Clinic 01": "medical-01",
            "Salon & Spa Template 01": "salon-01",
            "Photography": "photography-01",
            "Real Estate Template 01": "real-estate-01",
            "Education Template 01": "education-01",
            "Portfolio Template 01": "portfolio-01",
            "My Gym 24x7": "gym-01",
        }
        for raw, expected in cases.items():
            with self.subTest(raw=raw):
                self.assertEqual(normalize_template_name(raw), expected)

    def test_v2_and_higher_versions_supported(self):
        cases = {
            "gym-02": "gym-02",
            "Gym Template 02": "gym-02",
            "Gym V2": "gym-02",
            "gym 2": "gym-02",
            "medical-02": "medical-02",
            "salon-02": "salon-02",
            "Salon & Spa Template 02": "salon-02",
            "photography-02": "photography-02",
            "real-estate-02": "real-estate-02",
            "Real Estate Template 02": "real-estate-02",
            "education-02": "education-02",
            "portfolio-02": "portfolio-02",
            "gym-03": "gym-03",
        }
        for raw, expected in cases.items():
            with self.subTest(raw=raw):
                self.assertEqual(normalize_template_name(raw), expected)


class TestHeadBranding(unittest.TestCase):
    def test_render_template_uses_username_and_logo_favicon(self):
        html_out = render_template(
            "salon-01",
            {"salon_name": "Glow Studio", "logo": "/uploads/logos/glow.png"},
            "https://d24e11dzjriy3b.cloudfront.net",
            username="salon_trial1",
        )
        self.assertIn("<title>salon_trial1</title>", html_out)
        self.assertIn(
            '<link rel="icon" href="https://d24e11dzjriy3b.cloudfront.net/uploads/logos/glow.png" />',
            html_out,
        )
        self.assertIn('window.__SITE_USERNAME__ = "salon_trial1"', html_out)

    def test_render_template_uses_profile_image_and_monogram_fallback(self):
        portfolio_html = render_template(
            "portfolio-01",
            {"full_name": "A.N. Aslam", "profile_image": "/uploads/profiles/me.jpg"},
            "https://d24e11dzjriy3b.cloudfront.net",
            username="aslam_dev",
        )
        self.assertIn("<title>aslam_dev</title>", portfolio_html)
        self.assertIn(
            '<link rel="icon" href="https://d24e11dzjriy3b.cloudfront.net/uploads/profiles/me.jpg" />',
            portfolio_html,
        )

        no_logo_html = render_template(
            "gym-01",
            {"gym_name": "Iron Empire"},
            "https://d24e11dzjriy3b.cloudfront.net",
            username="iron_gym",
        )
        self.assertIn("<title>iron_gym</title>", no_logo_html)
        self.assertIn('<link rel="icon" href="data:image/svg+xml,', no_logo_html)

    def test_inject_head_branding_replaces_existing_vite_head_tags(self):
        dist_html = (
            '<!doctype html><html><head>'
            '<link rel="icon" type="image/svg+xml" href="./favicon.svg" />'
            '<title>salon-01</title>'
            '<script type="module" crossorigin src="./assets/index.js"></script>'
            '<link rel="stylesheet" crossorigin href="/assets/index.css">'
            '</head><body><div id="root"></div></body></html>'
        )
        out = _inject_head_branding(
            dist_html,
            "salon_trial1",
            "https://d24e11dzjriy3b.cloudfront.net/uploads/logos/salon.png",
            cloudfront_base="https://d24e11dzjriy3b.cloudfront.net",
            template_slug="salon-01",
        )
        self.assertIn("<title>salon_trial1</title>", out)
        self.assertNotIn("<title>salon-01</title>", out)
        self.assertNotIn('type="image/svg+xml"', out)
        self.assertIn(
            '<link rel="icon" href="https://d24e11dzjriy3b.cloudfront.net/uploads/logos/salon.png" />',
            out,
        )
        self.assertIn(
            'src="https://d24e11dzjriy3b.cloudfront.net/templates/salon-01/assets/index.js"',
            out,
        )
        self.assertIn(
            'href="https://d24e11dzjriy3b.cloudfront.net/templates/salon-01/assets/index.css"',
            out,
        )

    def test_render_template_handles_title_field_in_form_data(self):
        html_out = render_template(
            "portfolio-01",
            {
                "full_name": "Aslam Khan",
                "title": "Full Stack Developer",
                "username": "ignored_form_username",
            },
            "https://d24e11dzjriy3b.cloudfront.net",
            username="portfoliotest1",
        )
        self.assertIn("<title>portfoliotest1</title>", html_out)
        self.assertIn('"title": "Full Stack Developer"', html_out)


if __name__ == "__main__":
    unittest.main()
