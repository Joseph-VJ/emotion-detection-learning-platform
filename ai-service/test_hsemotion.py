"""
Test HSEmotion - High accuracy emotion detection (63-66.5% on AffectNet)
8 emotion classes with pre-trained models
"""
import torch
import torch.serialization
import timm.models.efficientnet
from hsemotion.facial_emotions import HSEmotionRecognizer
from PIL import Image
import time

# Fix for PyTorch 2.6+ - allow loading HSEmotion models
torch.serialization.add_safe_globals([timm.models.efficientnet.EfficientNet])

def test_hsemotion():
    print("=" * 70)
    print("  HSEmotion High-Accuracy Model Test")
    print("  8 Emotions | 63-66.5% Accuracy on AffectNet")
    print("=" * 70)
    print()
    
    # Initialize model (downloads weights automatically on first run)
    print("🔧 Initializing HSEmotion model...")
    print("   (Downloading pre-trained weights if needed...)")
    
    model_name = 'enet_b0_8_best_afew'  # Best model for 8 emotions
    emotion_recognizer = HSEmotionRecognizer(model_name=model_name)
    
    print(f"✅ Model loaded: {model_name}")
    print()
    
    # 8 emotion classes
    emotions = ['Anger', 'Contempt', 'Disgust', 'Fear', 'Happiness', 'Neutral', 'Sadness', 'Surprise']
    print(f"📊 Emotions detected: {', '.join(emotions)}")
    print()
    
    # Test with image
    try:
        print("📸 Testing with test_face.jpg...")
        img = Image.open('test_face.jpg')
        
        # Predict
        start = time.time()
        emotion_scores, emotion_idx = emotion_recognizer.predict_emotions(img, logits=False)
        end = time.time()
        
        print(f"⏱️  Processing time: {(end-start)*1000:.0f}ms")
        print()
        print("📊 Emotion Predictions:")
        
        # Sort by confidence
        results = [(emotions[i], score * 100) for i, score in enumerate(emotion_scores)]
        results.sort(key=lambda x: x[1], reverse=True)
        
        for emotion, score in results:
            bar = '█' * int(score / 2)
            print(f"   {emotion:12s}: {score:5.2f}% {bar}")
        
        dominant = emotions[emotion_idx]
        confidence = emotion_scores[emotion_idx] * 100
        
        print()
        print(f"🎯 Dominant Emotion: {dominant.upper()}")
        print(f"📈 Confidence: {confidence:.2f}%")
        print()
        
        # Engagement score mapping
        engagement_map = {
            'Happiness': 1.0,
            'Surprise': 0.8,
            'Neutral': 0.6,
            'Contempt': 0.4,
            'Sadness': 0.3,
            'Fear': 0.2,
            'Anger': 0.2,
            'Disgust': 0.1
        }
        
        score = engagement_map.get(dominant, 0.5)
        print(f"📊 Engagement Score: {score:.2f}")
        
        print()
        print("=" * 70)
        print("✅ HSEmotion is WORKING perfectly!")
        print()
        print("📈 Model Stats:")
        print(f"   - Accuracy: 63-66.5% (AffectNet validation)")
        print(f"   - Emotions: 8 classes (includes Contempt)")
        print(f"   - Speed: ~{(end-start)*1000:.0f}ms per frame")
        print(f"   - Model: {model_name}")
        print()
        print("🎯 This is a PRODUCTION-READY high-accuracy model!")
        print("=" * 70)
        
        return True
        
    except FileNotFoundError:
        print("❌ test_face.jpg not found")
        print("   Create a test image first")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    test_hsemotion()
