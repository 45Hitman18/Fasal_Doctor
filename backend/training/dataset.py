import os
import json
import cv2
import numpy as np
import torch
from torch.utils.data import Dataset
import albumentations as A
from albumentations.pytorch import ToTensorV2

class PlantDiseaseDataset(Dataset):
    def __init__(self, image_paths, labels, label_map, transform=None):
        self.image_paths = image_paths
        self.labels = labels
        self.label_map = label_map
        self.transform = transform

    def __len__(self):
        return len(self.image_paths)

    def __getitem__(self, idx):
        image_path = self.image_paths[idx]
        label = self.labels[idx]
        
        image = cv2.imread(image_path)
        if image is None:
            raise FileNotFoundError(f"Could not read image at {image_path}")
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        if self.transform:
            augmented = self.transform(image=image)
            image = augmented['image']
            
        return image, label, image_path

    @classmethod
    def from_kaggle_structure(cls, root_dir, transform=None, save_map_path='label_map.json'):
        if not os.path.exists(root_dir):
            raise FileNotFoundError(f"Root directory {root_dir} does not exist")
            
        classes = sorted([d for d in os.listdir(root_dir) if os.path.isdir(os.path.join(root_dir, d))])
        
        # Build standard label map
        label_map = {str(i): cls_name for i, cls_name in enumerate(classes)}
        
        # Build human readable multi-lingual map (mock/placeholder for all classes)
        human_map = {}
        for i, cls_name in enumerate(classes):
            # Try to parse class name
            parts = cls_name.split('___')
            crop = parts[0].replace('_', ' ') if len(parts) > 0 else cls_name
            disease = parts[1].replace('_', ' ') if len(parts) > 1 else "Healthy"
            
            en_name = f"{crop} {disease}".strip()
            
            human_map[str(i)] = {
                "raw": cls_name,
                "en": en_name,
                "hi": f"{en_name} (Hindi)",  # Placeholder
                "gu": f"{en_name} (Gujarati)", # Placeholder
                "mr": f"{en_name} (Marathi)"  # Placeholder
            }
            
        # Save maps
        full_map = {
            "label_map": label_map,
            "human_map": human_map
        }
        
        with open(save_map_path, 'w', encoding='utf-8') as f:
            json.dump(full_map, f, indent=4, ensure_ascii=False)
            
        image_paths = []
        labels = []
        
        for i, cls_name in enumerate(classes):
            cls_dir = os.path.join(root_dir, cls_name)
            for img_name in os.listdir(cls_dir):
                if img_name.lower().endswith(('.png', '.jpg', '.jpeg')):
                    image_paths.append(os.path.join(cls_dir, img_name))
                    labels.append(i)
                    
        return cls(image_paths, labels, label_map, transform)

def get_transforms():
    return A.Compose([
        A.RandomCrop(224, 224),
        A.HorizontalFlip(p=0.5),
        A.ColorJitter(brightness=0.3, contrast=0.3, saturation=0.3, p=0.5),
        A.CLAHE(p=0.3),
        A.GaussNoise(p=0.2),
        A.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
        ToTensorV2()
    ])
