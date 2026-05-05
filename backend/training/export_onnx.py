import os
import json
import time
import torch
import torch.nn as nn
import onnx
import onnxruntime as ort
import numpy as np
from efficientnet_pytorch import EfficientNet

def export_onnx():
    device = torch.device("cpu")
    
    # Load labels to get class count
    with open('label_map.json', 'r') as f:
        mapping_data = json.load(f)
        label_map = mapping_data['label_map']
        num_classes = len(label_map)

    # Load PyTorch Model
    model = EfficientNet.from_pretrained('efficientnet-b4')
    model._fc = nn.Linear(1792, num_classes)
    if os.path.exists("best_model.pth"):
        model.load_state_dict(torch.load("best_model.pth", map_location=device))
    model.eval()

    # Dummy input for tracing
    dummy_input = torch.randn(1, 3, 224, 224, device=device)
    
    # Paths
    onnx_path = "../app/models/disease_model.onnx"
    os.makedirs(os.path.dirname(onnx_path), exist_ok=True)

    # Export to ONNX
    torch.onnx.export(
        model,
        dummy_input,
        onnx_path,
        export_params=True,
        opset_version=17,
        do_constant_folding=True,
        input_names=['input'],
        output_names=['output'],
        dynamic_axes={'input': {0: 'batch_size'}, 'output': {0: 'batch_size'}}
    )
    print(f"Model exported to {onnx_path}")

    # Copy label map
    with open('../app/models/label_map.json', 'w') as f:
        json.dump(mapping_data, f, indent=4)
    print("Label map copied to ../app/models/label_map.json")

    # Validate against PyTorch
    with torch.no_grad():
        torch_out = model(dummy_input).numpy()

    sess_options = ort.SessionOptions()
    sess_options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    
    ort_sess = ort.InferenceSession(onnx_path, sess_options)
    ort_inputs = {ort_sess.get_inputs()[0].name: dummy_input.numpy()}
    ort_outs = ort_sess.run(None, ort_inputs)

    # Compare outputs
    np.testing.assert_allclose(torch_out, ort_outs[0], rtol=1e-03, atol=1e-05)
    print("ONNX model validation successful against PyTorch output.")

    # Model Size
    model_size_mb = os.path.getsize(onnx_path) / (1024 * 1024)
    print(f"Final Model Size: {model_size_mb:.2f} MB")

    # Inference Time
    times = []
    for _ in range(100):
        start = time.time()
        ort_sess.run(None, ort_inputs)
        times.append(time.time() - start)
        
    avg_time_ms = np.mean(times) * 1000
    print(f"Average Inference Time: {avg_time_ms:.2f} ms")

if __name__ == "__main__":
    export_onnx()
