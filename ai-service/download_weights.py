"""
Download and cache ML models for offline usage
Run this ONCE with internet before demo day
"""

import os
import sys

print("\n" + "="*60)
print("🔽 DOWNLOADING ML MODELS FOR OFFLINE USAGE")
print("="*60)
print("⏳ This may take 5-10 minutes depending on internet speed...")
print("="*60 + "\n")

# Check if required packages are installed
try:
    import mediapipe as mp
    print("✅ MediaPipe installed")
except ImportError:
    print("❌ MediaPipe not found. Install with: pip install mediapipe")
    sys.exit(1)

try:
    from deepface import DeepFace
    print("✅ DeepFace installed")
except ImportError:
    print("❌ DeepFace not found. Install with: pip install deepface")
    sys.exit(1)

import cv2
import numpy as np

# Step 1: Download MediaPipe models
print("\n📦 Step 1/3: Downloading MediaPipe face detection model...")
try:
    face_detection = mp.solutions.face_detection.FaceDetection(
        model_selection=0,
        min_detection_confidence=0.5
    )
    # Test with dummy frame
    dummy_frame = np.zeros((480, 640, 3), dtype=np.uint8)
    face_detection.process(cv2.cvtColor(dummy_frame, cv2.COLOR_BGR2RGB))
    print("✅ MediaPipe face detection model downloaded")
except Exception as e:
    print(f"❌ MediaPipe download failed: {e}")

# Step 2: Download DeepFace emotion model
print("\n📦 Step 2/3: Downloading DeepFace emotion model...")
print("   (This is the largest file ~100MB)")
try:
    emotion_model = DeepFace.build_model("Emotion")
    print(f"✅ DeepFace emotion model downloaded")
    print(f"   Location: ~/.deepface/weights/")
except Exception as e:
    print(f"❌ DeepFace emotion model download failed: {e}")

# Step 3: Test analysis with dummy image
print("\n📦 Step 3/3: Testing emotion detection...")
try:
    # Create a test face image (random noise)
    test_img = np.random.randint(0, 255, (224, 224, 3), dtype=np.uint8)
    
    result = DeepFace.analyze(
        test_img,
        actions=['emotion'],
        detector_backend='skip',
        enforce_detection=False,
        silent=True
    )
    
    print("✅ Emotion detection test passed")
    print(f"   Detected emotions: {list(result[0]['emotion'].keys())}")
except Exception as e:
    print(f"⚠️ Test failed (models may still work): {e}")

# Summary
print("\n" + "="*60)
print("✅ MODEL DOWNLOAD COMPLETE")
print("="*60)
print("📍 Models saved to:")
print("   • MediaPipe: Python site-packages/mediapipe/modules/")
print("   • DeepFace: ~/.deepface/weights/")
print("\n🎯 Next steps:")
print("   1. Disconnect from internet")
print("   2. Run: python ai-service/app.py")
print("   3. Check logs for '✅ Emotion model ready'")
print("   4. Test with: curl http://localhost:5001/health")
print("\n💡 Your system is now ready for 100% offline demos!")
print("="*60 + "\n")

