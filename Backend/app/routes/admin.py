"""Panel admin: pantau pengguna.

- GET /api/admin/users — session + admin saja. Daftar semua pengguna
  beserta jumlah device milik masing-masing, terbaru dulu.
"""
from flask import Blueprint, g, jsonify
from sqlalchemy import func

from app import db, errors
from app.auth import login_required
from app.models import Device, User

bp = Blueprint("admin", __name__)


@bp.get("/api/admin/users")
@login_required
def list_users():
    if g.user.role != "admin":
        return errors.forbidden("Hanya admin yang boleh mengakses panel admin.")
    counts = dict(db.session.query(Device.user_id, func.count(Device.id))
                  .group_by(Device.user_id).all())
    users = User.query.order_by(User.created_at.desc(), User.id.desc()).all()
    return jsonify({"users": [
        {**u.safe_dict(), "device_count": counts.get(u.id, 0)}
        for u in users
    ]}), 200
