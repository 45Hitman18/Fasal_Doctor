import kagglehub
import sys

print("Initiating PlantVillage dataset download...")
try:
    path = kagglehub.dataset_download("abdallahalidev/plantvillage-dataset")
    print(f"SUCCESS! Dataset path: {path}")
except Exception as e:
    print(f"ERROR occurred: {e}")
    sys.exit(1)
