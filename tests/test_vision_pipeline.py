"""Unit tests untuk YOLO vision adapter AquaSmart."""
import io
import unittest
from PIL import Image
from Backend.ml import yolo_adapter


class TestVisionPipeline(unittest.TestCase):
    def setUp(self):
        # Buat citra RGB sintesis 640x640
        img = Image.new("RGB", (640, 640), color=(40, 180, 50))
        buf = io.BytesIO()
        img.save(buf, format="JPEG")
        self.synthetic_jpeg = buf.getvalue()

    def test_predict_melon_structure(self):
        result = yolo_adapter.predict_melon(self.synthetic_jpeg)
        self.assertIsInstance(result, dict)
        self.assertEqual(result["domain"], "melon")
        self.assertIn("detections", result)
        self.assertIn("recommendations", result)
        self.assertIn("primary_status", result)
        self.assertIn("severity", result)
        self.assertIsInstance(result["detections"], list)
        self.assertIsInstance(result["recommendations"], list)
        self.assertGreaterEqual(result["detections_count"], 1)

    def test_predict_fish_structure(self):
        result = yolo_adapter.predict_fish(self.synthetic_jpeg)
        self.assertIsInstance(result, dict)
        self.assertEqual(result["domain"], "fish")
        self.assertIn("detected_fish_count", result)
        self.assertIn("healthy_count", result)
        self.assertIn("diseased_count", result)
        self.assertIn("detections", result)
        self.assertIn("water_quality_actions", result)
        self.assertIsInstance(result["detections"], list)
        self.assertIsInstance(result["water_quality_actions"], list)

    def test_predict_invalid_input(self):
        with self.assertRaises(ValueError):
            yolo_adapter.predict_melon(b"not_an_image")


if __name__ == "__main__":
    unittest.main()
