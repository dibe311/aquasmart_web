"""Tests untuk Vision REST API AquaSmart."""
import hashlib
import io
import pytest
from PIL import Image

from app import create_app, db
from app.models import Alert, Device, DeviceCredential, GrowthObservation, User

DEVICE_ID = "AQS-TEST-01"
RAW_KEY = "test-device-key-1234567890"


@pytest.fixture()
def client():
    app = create_app("testing")
    app.config["SECRET_KEY"] = "test-secret"
    with app.test_client() as c:
        with app.app_context():
            db.create_all()
            import bcrypt
            pw = bcrypt.hashpw(b"rahasia123", bcrypt.gensalt()).decode()
            db.session.add(User(username="admin@t", contact="admin@t",
                                name="Admin", password_hash=pw, role="admin"))
            db.session.add(Device(id=DEVICE_ID, user_id=1, name="Kolam Tes",
                                  location="Lab"))
            db.session.add(DeviceCredential(
                device_id=DEVICE_ID,
                key_hash=hashlib.sha256(RAW_KEY.encode()).hexdigest(),
                rotated_at="2026-10-10T00:00:00Z"))
            db.session.commit()
        yield c


def _login(client):
    r = client.post("/api/auth/login",
                    json={"username": "admin@t", "password": "rahasia123"})
    assert r.status_code == 200
    return r.json["csrf_token"]


def _make_dummy_image_bytes():
    img = Image.new("RGB", (640, 640), color=(34, 139, 34))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_detect_melon_unauthorized(client):
    # POST tanpa token / session -> 401
    r = client.post("/api/v1/vision/detect-melon")
    assert r.status_code == 401
    assert "error" in r.json


def test_detect_melon_authorized_and_persistence(client):
    _login(client)
    img_bytes = _make_dummy_image_bytes()
    data = {
        "image": (io.BytesIO(img_bytes), "melon_leaf.jpg"),
        "device_id": DEVICE_ID,
    }
    r = client.post("/api/v1/vision/detect-melon", data=data, content_type="multipart/form-data")
    assert r.status_code == 200, r.json
    res = r.json
    assert res["domain"] == "melon"
    assert "detections_count" in res
    assert "primary_status" in res
    assert "severity" in res
    assert "detections" in res
    assert "recommendations" in res
    assert "logged_observation_id" in res

    # Verifikasi rekaman di database
    obs_id = res["logged_observation_id"]
    with client.application.app_context():
        obs = db.session.get(GrowthObservation, obs_id)
        assert obs is not None
        assert obs.provenance == "vision_yolo"
        assert obs.device_id == DEVICE_ID
        assert "Vision YOLOv11" in obs.notes


def test_detect_melon_device_key_auth(client):
    img_bytes = _make_dummy_image_bytes()
    data = {
        "image": (io.BytesIO(img_bytes), "leaf.jpg"),
        "device_id": DEVICE_ID,
    }
    headers = {"X-Device-Key": RAW_KEY}
    r = client.post("/api/v1/vision/detect-melon", data=data, headers=headers, content_type="multipart/form-data")
    assert r.status_code == 200
    assert r.json["domain"] == "melon"


def test_detect_fish_authorized(client):
    _login(client)
    img_bytes = _make_dummy_image_bytes()
    data = {
        "image": (io.BytesIO(img_bytes), "fish_pond.png"),
        "device_id": DEVICE_ID,
    }
    r = client.post("/api/v1/vision/detect-fish", data=data, content_type="multipart/form-data")
    assert r.status_code == 200, r.json
    res = r.json
    assert res["domain"] == "fish"
    assert "detected_fish_count" in res
    assert "healthy_count" in res
    assert "diseased_count" in res
    assert "primary_issues" in res
    assert "detections" in res
    assert "water_quality_actions" in res
    assert "logged_observation_id" in res


def test_detect_missing_image_file(client):
    _login(client)
    r = client.post("/api/v1/vision/detect-melon", data={"device_id": DEVICE_ID}, content_type="multipart/form-data")
    assert r.status_code == 422


def test_detect_invalid_file_extension(client):
    _login(client)
    data = {
        "image": (io.BytesIO(b"fake data"), "document.pdf"),
        "device_id": DEVICE_ID,
    }
    r = client.post("/api/v1/vision/detect-melon", data=data, content_type="multipart/form-data")
    assert r.status_code == 422
