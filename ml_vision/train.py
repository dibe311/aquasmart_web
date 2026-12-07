"""Pipeline training YOLOv11 untuk Melon & Ikan AquaSmart.

Mendukung target melon (daun NFT) dan fish (lele/nila kolam).
"""
import argparse
import sys
from pathlib import Path

# Parameter augmentasi spesifik domain
MELON_AUGS = {
    "hsv_h": 0.015,
    "hsv_s": 0.7,
    "hsv_v": 0.4,
    "degrees": 15.0,
    "translate": 0.1,
    "scale": 0.5,
    "shear": 2.0,
    "flipud": 0.0,
    "fliplr": 0.5,
    "mosaic": 1.0,
}

FISH_AUGS = {
    "hsv_h": 0.03,
    "hsv_s": 0.8,
    "hsv_v": 0.5,
    "degrees": 20.0,
    "fliplr": 0.5,
    "flipud": 0.5,
    "mosaic": 0.8,
    "blur": 0.1,
}

DEFAULT_HYPERS = {
    "imgsz": 640,
    "epochs": 50,
    "batch": 16,
    "patience": 10,
    "optimizer": "auto",
    "lr0": 0.01,
    "lrf": 0.01,
}


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Train YOLOv11 model for AquaSmart")
    parser.add_argument("--target", choices=["melon", "fish"], required=True,
                        help="Domain target: melon atau fish")
    parser.add_argument("--data", type=str, default="",
                        help="Path ke file dataset YAML (default: auto)")
    parser.add_argument("--epochs", type=int, default=50,
                        help="Jumlah epoch training (default: 50)")
    parser.add_argument("--batch", type=int, default=16,
                        help="Ukuran batch (default: 16)")
    parser.add_argument("--device", type=str, default="cpu",
                        help="Device training: cpu atau 0 (default: cpu)")
    parser.add_argument("--weights", type=str, default="yolo11n.pt",
                        help="Bobot awal YOLOv11 (default: yolo11n.pt)")
    parser.add_argument("--dry-run", action="store_true",
                        help="Validasi parameter tanpa menjalankan training aktual")
    return parser.parse_args(argv)


def get_default_data_yaml(target: str) -> Path:
    base = Path(__file__).parent / "datasets"
    if target == "melon":
        return base / "melon_dataset.yaml"
    return base / "fish_dataset.yaml"


def train(target: str, data_yaml: str, epochs: int = 50, batch: int = 16,
          device: str = "cpu", weights: str = "yolo11n.pt", dry_run: bool = False):
    yaml_path = Path(data_yaml) if data_yaml else get_default_data_yaml(target)
    if not yaml_path.exists():
        raise FileNotFoundError(f"Dataset YAML tidak ditemukan: {yaml_path}")

    augs = MELON_AUGS if target == "melon" else FISH_AUGS
    project_dir = Path(__file__).parent / "runs"
    run_name = target

    train_args = {
        **DEFAULT_HYPERS,
        **augs,
        "data": str(yaml_path.resolve()),
        "epochs": epochs,
        "batch": batch,
        "device": device,
        "project": str(project_dir.resolve()),
        "name": run_name,
        "exist_ok": True,
    }

    if dry_run:
        print(f"[DRY-RUN] Training configuration verified for target: {target}")
        print(f"Data YAML: {yaml_path}")
        print(f"Weights: {weights}")
        print(f"Hyperparameters + Augmentations: {train_args}")
        return train_args

    try:
        from ultralytics import YOLO
    except ImportError as err:
        raise RuntimeError(
            "ultralytics belum terinstall. Install dengan: pip install ultralytics"
        ) from err

    model = YOLO(weights)
    results = model.train(**train_args)
    return results


def main():
    args = parse_args()
    try:
        train(
            target=args.target,
            data_yaml=args.data,
            epochs=args.epochs,
            batch=args.batch,
            device=args.device,
            weights=args.weights,
            dry_run=args.dry_run,
        )
    except Exception as exc:
        print(f"Error training {args.target}: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
