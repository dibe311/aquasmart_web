"""AquaSmart Computer Vision REST API (YOLOv11 Multi-Domain).

Endpoints:
- POST /api/v1/vision/detect-melon (Deteksi penyakit daun melon NFT greenhouse)
- POST /api/v1/vision/detect-fish (Deteksi kesehatan lele/nila kolam akuaponik)

Mendukung autentikasi Session Login atau Header X-Device-Key.
Secara otomatis mencatat hasil diagnosis ke growth_observations dan membuat
alert bila kondisi darurat terdeteksi.
"""
from datetime import date
import logging
import os
from pathlib import Path
import uuid
from typing import Any, Optional, Tuple

from flask import Blueprint, current_app, g, jsonify, request
from werkzeug.utils import secure_filename

from app import db, errors
from app.auth import current_user, verify_device_key
from app.models import Alert, Device, GrowthObservation, User
from ml.yolo_adapter import predict_melon, predict_fish

log = logging.getLogger(__name__)

bp = Blueprint("vision", __name__)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def _authenticate_caller() -> Tuple[Optional[User], Optional[str], Optional[Any]]:
    """Cek sesi login pengguna atau header X-Device-Key."""
    # 1. Cek sesi login web dashboard
    user = current_user()
    req_device_id = (
        request.form.get("device_id")
        or request.args.get("device_id")
        or request.headers.get("X-Device-Id")
    )
    if req_device_id:
        req_device_id = req_device_id.strip()

    if user:
        g.user = user
        # Jika device_id tidak disertakan, gunakan device pertama milik user bila ada
        if not req_device_id:
            first_dev = Device.query.filter_by(user_id=user.id).first()
            if not first_dev and user.role == "admin":
                first_dev = Device.query.order_by(Device.id.asc()).first()
            if first_dev:
                req_device_id = first_dev.id
        return user, req_device_id, None

    # 2. Cek X-Device-Key (firmware ESP32 / edge gateway)
    device_key = request.headers.get("X-Device-Key", "").strip()
    if device_key and req_device_id:
        if verify_device_key(req_device_id, device_key):
            g.device_id = req_device_id
            dev = db.session.get(Device, req_device_id)
            dev_user = db.session.get(User, dev.user_id) if dev and dev.user_id else None
            return dev_user, req_device_id, None
        return None, None, errors.unauthorized("Device key tidak valid.")

    return None, None, errors.unauthorized("Autentikasi gagal: butuh sesi login atau X-Device-Key valid.")


def _save_uploaded_image(file_storage) -> Tuple[Optional[bytes], Optional[str], Optional[Any]]:
    """Validasi file upload dan simpan dengan nama UUID aman di instance/uploads/vision/."""
    if not file_storage or not file_storage.filename:
        return None, None, errors.unprocessable("Field file 'image' wajib disertakan.")

    orig_name = secure_filename(file_storage.filename)
    ext = Path(orig_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        return None, None, errors.unprocessable(
            f"Ekstensi file {ext or 'tanpa ekstensi'} tidak didukung. Gunakan JPG/PNG/WEBP."
        )

    # Baca file bytes
    try:
        data = file_storage.read()
    except Exception as exc:
        return None, None, errors.bad_request(f"Gagal membaca buffer gambar: {exc}")

    if not data:
        return None, None, errors.unprocessable("File gambar kosong (0 bytes).")
    if len(data) > MAX_FILE_SIZE:
        return None, None, errors.unprocessable("Ukuran file gambar melebihi batas 10 MB.")

    # Simpan ke folder uploads lokal dengan sanitasi UUID hex murni
    try:
        upload_dir = Path(current_app.instance_path) / "uploads" / "vision"
        upload_dir.mkdir(parents=True, exist_ok=True)
        safe_filename = f"{uuid.uuid4().hex}{ext}"
        saved_path = upload_dir / safe_filename
        saved_path.write_bytes(data)
    except Exception as exc:
        log.warning("Gagal menyimpan file gambar ke disk: %s", exc)

    return data, safe_filename, None


def _log_detection_record(user: Optional[User], device_id: Optional[str],
                          domain: str, primary_status: str, severity: str,
                          summary_text: str) -> Optional[int]:
    """Catat hasil deteksi ke tabel growth_observations dan alerts jika kritis."""
    if not user or not device_id:
        return None

    dev = db.session.get(Device, device_id)
    if not dev:
        return None

    logged_id = None
    try:
        today_str = date.today().isoformat()
        notes = (
            f"[Vision YOLOv11 - {domain.capitalize()}] Status: {primary_status}, "
            f"Severity: {severity}. {summary_text}"
        )[:2000]

        ob = GrowthObservation(
            user_id=user.id,
            device_id=device_id,
            observed_at=today_str,
            notes=notes,
            provenance="vision_yolo",
            source_session=uuid.uuid4().hex[:16],
        )
        db.session.add(ob)
        db.session.flush()
        logged_id = ob.id

        # Buat alert bila tingkat keparahan tinggi / penyakit menular
        if severity in ("high", "danger", "moderate", "warning") and primary_status not in ("melon_healthy", "lele_healthy", "nila_healthy"):
            alert_sev = "danger" if severity in ("high", "danger") else "warning"
            msg = f"[Vision Alert] Terdeteksi gejala {primary_status} pada {domain} (tingkat {severity})."
            alert = Alert(
                device_id=device_id,
                severity=alert_sev,
                message=msg,
                provenance="vision_yolo",
                source_session=uuid.uuid4().hex[:16],
            )
            db.session.add(alert)

        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        log.warning("Gagal mencatat observasi vision ke database: %s", exc)

    return logged_id


@bp.post("/api/v1/vision/detect-melon")
def detect_melon():
    user, device_id, auth_err = _authenticate_caller()
    if auth_err:
        return auth_err

    image_file = request.files.get("image")
    image_bytes, _, file_err = _save_uploaded_image(image_file)
    if file_err:
        return file_err

    try:
        prediction = predict_melon(image_bytes)
    except Exception as exc:
        log.error("Error inferensi melon: %s", exc, exc_info=True)
        return errors.err("vision_inference_error", f"Gagal memproses analisis citra melon: {exc}", 500)

    # Catat ke database observasi
    summary = f"Deteksi: {prediction['detections_count']} objek. Rekomendasi: {'; '.join(prediction['recommendations'][:2])}"
    logged_id = _log_detection_record(
        user=user,
        device_id=device_id,
        domain="melon",
        primary_status=prediction["primary_status"],
        severity=prediction["severity"],
        summary_text=summary,
    )

    response_payload = {
        "domain": "melon",
        "detections_count": prediction["detections_count"],
        "primary_status": prediction["primary_status"],
        "severity": prediction["severity"],
        "detections": prediction["detections"],
        "recommendations": prediction["recommendations"],
    }
    if logged_id is not None:
        response_payload["logged_observation_id"] = logged_id

    return jsonify(response_payload), 200


@bp.post("/api/v1/vision/detect-fish")
def detect_fish():
    user, device_id, auth_err = _authenticate_caller()
    if auth_err:
        return auth_err

    image_file = request.files.get("image")
    image_bytes, _, file_err = _save_uploaded_image(image_file)
    if file_err:
        return file_err

    try:
        prediction = predict_fish(image_bytes)
    except Exception as exc:
        log.error("Error inferensi fish: %s", exc, exc_info=True)
        return errors.err("vision_inference_error", f"Gagal memproses analisis citra ikan: {exc}", 500)

    summary = f"Total ikan: {prediction['detected_fish_count']} (sehat: {prediction['healthy_count']}, sakit: {prediction['diseased_count']}). Gejala: {', '.join(prediction['primary_issues']) if prediction['primary_issues'] else 'tidak ada'}."
    logged_id = _log_detection_record(
        user=user,
        device_id=device_id,
        domain="fish",
        primary_status=prediction["primary_issues"][0] if prediction["primary_issues"] else "healthy",
        severity=prediction["severity"],
        summary_text=summary,
    )

    response_payload = {
        "domain": "fish",
        "detected_fish_count": prediction["detected_fish_count"],
        "healthy_count": prediction["healthy_count"],
        "diseased_count": prediction["diseased_count"],
        "primary_issues": prediction["primary_issues"],
        "detections": prediction["detections"],
        "water_quality_actions": prediction["water_quality_actions"],
    }
    if logged_id is not None:
        response_payload["logged_observation_id"] = logged_id

    return jsonify(response_payload), 200
