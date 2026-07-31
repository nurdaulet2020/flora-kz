"""
Инференс обученной модели. Положите свой файл в backend/ml/model.pt —
чекпоинт вида {"model_state_dict": ..., "class_names": [...]} (ResNet18).
Пока файла нет — API честно отвечает ready=false, приложение продолжает работать.
"""
from pathlib import Path

MODEL_PATH = Path(__file__).parent / "ml" / "model.pt"
CLASS_NAMES: list[str] = []
_model = None


def model_is_ready() -> bool:
    return MODEL_PATH.exists()


def load_model():
    global _model
    if _model is not None or not model_is_ready():
        return _model

    import torch
    import torch.nn as nn
    from torchvision import models

    ckpt = torch.load(MODEL_PATH, map_location="cpu", weights_only=False)
    class_names = ckpt["class_names"]
    model = models.resnet18(weights=None)
    model.fc = nn.Linear(model.fc.in_features, len(class_names))
    model.load_state_dict(ckpt["model_state_dict"])
    model.eval()

    CLASS_NAMES[:] = class_names
    _model = model
    return _model


def predict(photo_path: Path, top_k: int = 3) -> list[dict]:
    model = load_model()
    if model is None:
        return []

    import torch
    from torchvision import transforms
    from PIL import Image

    tf = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])
    img = Image.open(photo_path).convert("RGB")
    with torch.no_grad():
        probs = torch.softmax(model(tf(img).unsqueeze(0))[0], dim=0)
    k = min(top_k, len(CLASS_NAMES))
    values, idx = torch.topk(probs, k)
    return [
        {"species": CLASS_NAMES[i], "confidence": round(float(v), 4)}
        for v, i in zip(values.tolist(), idx.tolist())
    ]
