import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from utils.template_engine import normalize_template_name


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


if __name__ == "__main__":
    unittest.main()
