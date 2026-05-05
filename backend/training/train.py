import os
import argparse
import json
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
from torch.optim.lr_scheduler import CosineAnnealingLR
from efficientnet_pytorch import EfficientNet
import mlflow
from sklearn.metrics import f1_score, accuracy_score
from rich.console import Console
from rich.table import Table
from dataset import PlantDiseaseDataset, get_transforms

console = Console()

def calculate_class_weights(labels, num_classes):
    counts = np.bincount(labels, minlength=num_classes)
    total = len(labels)
    # Avoid division by zero
    counts = np.where(counts == 0, 1, counts)
    weights = total / (num_classes * counts)
    return torch.tensor(weights, dtype=torch.float32)

def train_model(args):
    # Initialize MLflow
    mlflow.set_experiment("Plant_Disease_Detection")
    
    with mlflow.start_run():
        mlflow.log_params({
            "lr": 1e-4,
            "batch_size": args.batch_size,
            "epochs": args.epochs,
            "weight_decay": 1e-4
        })

        # Dataset setup
        transform = get_transforms()
        full_dataset = PlantDiseaseDataset.from_kaggle_structure(args.data_dir, transform=transform)
        
        num_classes = len(full_dataset.label_map)
        train_size = int(0.8 * len(full_dataset))
        val_size = len(full_dataset) - train_size
        train_dataset, val_dataset = random_split(full_dataset, [train_size, val_size])
        
        train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True, num_workers=2)
        val_loader = DataLoader(val_dataset, batch_size=args.batch_size, shuffle=False, num_workers=2)
        
        # Model setup
        model = EfficientNet.from_pretrained('efficientnet-b4')
        model._fc = nn.Linear(1792, num_classes)
        
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        model = model.to(device)
        
        # Loss and Optimizer
        train_labels = [full_dataset.labels[i] for i in train_dataset.indices]
        class_weights = calculate_class_weights(train_labels, num_classes).to(device)
        criterion = nn.CrossEntropyLoss(weight=class_weights)
        
        optimizer = optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
        scheduler = CosineAnnealingLR(optimizer, T_max=args.epochs)
        
        best_val_loss = float('inf')
        patience = 5
        patience_counter = 0
        
        # Rich Table Setup
        table = Table(title="Training Progress")
        table.add_column("Epoch")
        table.add_column("Train Loss")
        table.add_column("Val Loss")
        table.add_column("Val Acc")
        
        for epoch in range(args.epochs):
            model.train()
            train_losses = []
            
            for images, labels, _ in train_loader:
                images, labels = images.to(device), labels.to(device)
                
                optimizer.zero_grad()
                outputs = model(images)
                loss = criterion(outputs, labels)
                loss.backward()
                optimizer.step()
                
                train_losses.append(loss.item())
                
            scheduler.step()
            
            # Validation
            model.eval()
            val_losses = []
            all_preds = []
            all_labels = []
            
            with torch.no_grad():
                for images, labels, _ in val_loader:
                    images, labels = images.to(device), labels.to(device)
                    outputs = model(images)
                    loss = criterion(outputs, labels)
                    
                    val_losses.append(loss.item())
                    preds = torch.argmax(outputs, dim=1)
                    
                    all_preds.extend(preds.cpu().numpy())
                    all_labels.extend(labels.cpu().numpy())
                    
            avg_train_loss = np.mean(train_losses)
            avg_val_loss = np.mean(val_losses)
            val_acc = accuracy_score(all_labels, all_preds)
            f1_per_class = f1_score(all_labels, all_preds, average=None)
            macro_f1 = np.mean(f1_per_class)
            
            # Log to MLflow
            mlflow.log_metrics({
                "train_loss": avg_train_loss,
                "val_loss": avg_val_loss,
                "val_accuracy": val_acc,
                "macro_f1": macro_f1
            }, step=epoch)
            
            # Per-class F1 logging
            for i, f1 in enumerate(f1_per_class):
                mlflow.log_metric(f"f1_class_{i}", f1, step=epoch)
                
            table.add_row(str(epoch+1), f"{avg_train_loss:.4f}", f"{avg_val_loss:.4f}", f"{val_acc:.4f}")
            console.print(table)
            
            # Early Stopping & Checkpointing
            if avg_val_loss < best_val_loss:
                best_val_loss = avg_val_loss
                patience_counter = 0
                torch.save(model.state_dict(), "best_model.pth")
                mlflow.log_artifact("best_model.pth")
            else:
                patience_counter += 1
                
            if patience_counter >= patience:
                console.print(f"[bold red]Early stopping triggered at epoch {epoch+1}[/bold red]")
                break

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", type=str, required=True)
    parser.add_argument("--epochs", type=int, default=30)
    parser.add_argument("--batch_size", type=int, default=32)
    parser.add_argument("--resume", type=str, default=None)
    args = parser.parse_args()
    
    train_model(args)
