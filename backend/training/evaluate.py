import os
import argparse
import json
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from efficientnet_pytorch import EfficientNet
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import seaborn as sns
import matplotlib.pyplot as plt
from dataset import PlantDiseaseDataset, get_transforms

def evaluate_model(args):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    
    # Load label map to know number of classes
    with open('label_map.json', 'r') as f:
        mapping_data = json.load(f)
        label_map = mapping_data['label_map']
        num_classes = len(label_map)

    # Model setup
    model = EfficientNet.from_pretrained('efficientnet-b4')
    model._fc = nn.Linear(1792, num_classes)
    model.load_state_dict(torch.load(args.checkpoint, map_location=device))
    model = model.to(device)
    model.eval()

    # Dataset
    transform = get_transforms()
    dataset = PlantDiseaseDataset.from_kaggle_structure(args.data_dir, transform=transform)
    loader = DataLoader(dataset, batch_size=args.batch_size, shuffle=False)

    all_preds = []
    all_labels = []

    with torch.no_grad():
        for images, labels, _ in loader:
            images, labels = images.to(device), labels.to(device)
            outputs = model(images)
            preds = torch.argmax(outputs, dim=1)
            
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())

    # Metrics
    acc = accuracy_score(all_labels, all_preds)
    print(f"Overall Accuracy: {acc:.4f}")

    report_dict = classification_report(all_labels, all_preds, target_names=[label_map[str(i)] for i in range(num_classes)], output_dict=True)
    report_df = pd.DataFrame(report_dict).transpose()
    report_df.to_csv("classification_report.csv")
    print("Saved classification report to classification_report.csv")

    # Confusion Matrix
    cm = confusion_matrix(all_labels, all_preds)
    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                xticklabels=[label_map[str(i)] for i in range(num_classes)],
                yticklabels=[label_map[str(i)] for i in range(num_classes)])
    plt.xlabel('Predicted')
    plt.ylabel('Actual')
    plt.title('Confusion Matrix')
    plt.tight_layout()
    plt.savefig("confusion_matrix.png")
    print("Saved confusion matrix to confusion_matrix.png")

    # 5 Most Confused Pairs
    np.fill_diagonal(cm, 0)
    top_5_indices = np.unravel_index(np.argsort(cm.ravel())[::-1][:5], cm.shape)
    
    print("\nTop 5 Most Confused Class Pairs:")
    for i in range(5):
        actual_idx = top_5_indices[0][i]
        pred_idx = top_5_indices[1][i]
        count = cm[actual_idx, pred_idx]
        if count > 0:
            print(f"{i+1}. Actual: {label_map[str(actual_idx)]} | Predicted: {label_map[str(pred_idx)]} | Count: {count}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", type=str, required=True)
    parser.add_argument("--checkpoint", type=str, default="best_model.pth")
    parser.add_argument("--batch_size", type=int, default=32)
    args = parser.parse_args()
    
    evaluate_model(args)
