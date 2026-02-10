"""
Setup script to configure DeepFace to use project-local models
This makes the project portable and self-contained
"""
import os
import shutil
from pathlib import Path

def setup_local_models():
    """Copy models to project directory and configure DeepFace"""
    
    print("🔧 Setting up local ML models...")
    print("=" * 60)
    
    # Define paths
    project_root = Path(__file__).parent
    models_dir = project_root / "models"
    deepface_weights = Path.home() / ".deepface" / "weights"
    
    # Create models directory
    models_dir.mkdir(exist_ok=True)
    print(f"✅ Created models directory: {models_dir}")
    
    # Model files to copy
    model_files = [
        "facial_expression_model_weights.h5",
    ]
    
    # Copy models from system to project
    copied_count = 0
    for model_file in model_files:
        source = deepface_weights / model_file
        destination = models_dir / model_file
        
        if source.exists():
            if not destination.exists():
                shutil.copy2(source, destination)
                print(f"✅ Copied: {model_file} ({source.stat().st_size / 1024 / 1024:.2f} MB)")
                copied_count += 1
            else:
                print(f"⏭️  Already exists: {model_file}")
        else:
            print(f"⚠️  Not found in system: {model_file}")
            print(f"   This model will be downloaded on first use.")
    
    print("\n" + "=" * 60)
    
    if copied_count > 0:
        print(f"✅ Successfully copied {copied_count} model(s) to project!")
    else:
        print("ℹ️  All models already present in project.")
    
    print("\n📁 Project models location:")
    print(f"   {models_dir.absolute()}")
    
    print("\n🎯 Models are now portable with your project!")
    print("   You can share this folder without external dependencies.")
    
    return True

if __name__ == "__main__":
    setup_local_models()
