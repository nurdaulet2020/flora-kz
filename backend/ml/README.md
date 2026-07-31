# Сюда кладётся модель

Положите файл `model.pt` в эту папку — и определение заработает без изменений кода.

Формат чекпоинта (как в вашем train_colab.ipynb):

```python
torch.save({"model_state_dict": model.state_dict(), "class_names": class_names}, "model.pt")
```

Архитектура — ResNet18, вход 224×224, нормализация ImageNet.
Если у вас другая архитектура — поправьте `load_model()` в `../model_service.py`.
