"""
Comprehensive Emotion Detection Test - All 7 Emotions
Tests the AI service with different facial expressions to verify all emotions can be detected
"""
import requests
import base64
from PIL import Image, ImageDraw
import io
import time

# AI Service URL
API_URL = "http://localhost:5001/analyze"

def create_face_image(emotion_type):
    """Create a test face image showing different emotions"""
    img = Image.new('RGB', (200, 200), color='white')
    draw = ImageDraw.Draw(img)
    
    # Draw face outline
    draw.ellipse([40, 40, 160, 160], outline='black', width=3)
    
    # Draw eyes based on emotion
    if emotion_type in ['angry', 'sad', 'disgust']:
        # Narrowed/angled eyes
        draw.line([70, 80, 90, 85], fill='black', width=3)
        draw.line([110, 85, 130, 80], fill='black', width=3)
    elif emotion_type == 'surprise':
        # Wide open eyes
        draw.ellipse([70, 75, 85, 95], outline='black', width=3)
        draw.ellipse([115, 75, 130, 95], outline='black', width=3)
    elif emotion_type == 'fear':
        # Wide eyes with raised position
        draw.ellipse([70, 70, 85, 90], outline='black', width=3)
        draw.ellipse([115, 70, 130, 90], outline='black', width=3)
    else:  # happy, neutral
        # Normal eyes
        draw.ellipse([70, 80, 85, 95], fill='black')
        draw.ellipse([115, 80, 130, 95], fill='black')
    
    # Draw nose
    draw.line([100, 100, 100, 120], fill='black', width=2)
    
    # Draw mouth based on emotion
    if emotion_type == 'happy':
        # Smiling mouth (upward curve)
        draw.arc([70, 110, 130, 145], start=0, end=180, fill='black', width=3)
    elif emotion_type == 'sad':
        # Frowning mouth (downward curve)
        draw.arc([70, 130, 130, 165], start=180, end=360, fill='black', width=3)
    elif emotion_type == 'angry':
        # Straight/downward mouth with furrowed brow
        draw.line([70, 135, 130, 135], fill='black', width=3)
        draw.line([60, 65, 85, 75], fill='black', width=3)  # Left brow
        draw.line([115, 75, 140, 65], fill='black', width=3)  # Right brow
    elif emotion_type == 'surprise':
        # Open mouth (oval)
        draw.ellipse([85, 130, 115, 150], outline='black', width=3)
    elif emotion_type == 'fear':
        # Slightly open mouth with tension
        draw.arc([80, 125, 120, 150], start=0, end=180, fill='black', width=3)
    elif emotion_type == 'disgust':
        # Twisted mouth
        draw.arc([70, 125, 110, 145], start=0, end=180, fill='black', width=2)
        draw.line([110, 135, 130, 130], fill='black', width=2)
    else:  # neutral
        # Straight mouth
        draw.line([80, 135, 120, 135], fill='black', width=2)
    
    return img

def test_emotion(emotion_name):
    """Test a specific emotion"""
    print(f"\n{'='*60}")
    print(f"Testing: {emotion_name.upper()}")
    print('='*60)
    
    # Create test image
    img = create_face_image(emotion_name)
    filename = f"test_{emotion_name}.jpg"
    img.save(filename)
    print(f"✓ Created test image: {filename}")
    
    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='JPEG')
    img_base64 = base64.b64encode(buffer.getvalue()).decode()
    
    # Send to API
    print(f"✓ Sending to AI service...")
    start_time = time.time()
    
    try:
        response = requests.post(
            API_URL,
            json={'image': img_base64},
            timeout=10
        )
        
        elapsed = time.time() - start_time
        
        if response.status_code == 200:
            result = response.json()
            print(f"\n📊 Results:")
            print(f"   Detected Emotion: {result.get('emotion', 'unknown')}")
            print(f"   Confidence: {result.get('confidence', 0)*100:.1f}%")
            print(f"   Engagement Score: {result.get('score', result.get('engagement_score', 0))}")
            print(f"   Processing Time: {elapsed:.3f}s")
            
            print(f"\n   All Emotion Scores:")
            emotions = result.get('all_emotions', result.get('emotions', {}))
            if emotions:
                for emo, score in sorted(emotions.items(), key=lambda x: x[1], reverse=True):
                    bar = '█' * int(score/100 * 30) if score > 1 else '█' * int(score * 30)
                    score_pct = score if score > 1 else score * 100
                    print(f"      {emo:10s}: {score_pct:5.1f}% {bar}")
            
            return result
        else:
            print(f"❌ Error {response.status_code}: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Request failed: {e}")
        return None

def main():
    print("="*60)
    print("  EduQuest AI - ALL 7 EMOTIONS TEST")
    print("="*60)
    print("\nThis test creates faces showing different emotions")
    print("to verify the model can detect ALL emotion types.\n")
    
    # Test all 7 emotions
    emotions = ['happy', 'sad', 'angry', 'surprise', 'fear', 'disgust', 'neutral']
    results = {}
    
    for emotion in emotions:
        result = test_emotion(emotion)
        if result:
            results[emotion] = result
        time.sleep(0.5)  # Brief pause between tests
    
    # Summary
    print("\n" + "="*60)
    print("  SUMMARY - EMOTION DETECTION CAPABILITIES")
    print("="*60)
    
    detected_emotions = set()
    for emotion, result in results.items():
        detected_emotions.add(result['emotion'])
    
    print(f"\n✅ Model can detect {len(detected_emotions)} different emotions:")
    for emo in sorted(detected_emotions):
        print(f"   ✓ {emo}")
    
    print(f"\n📋 Test Results:")
    for emotion, result in results.items():
        detected = result.get('emotion', 'unknown')
        confidence = result.get('confidence', 0)*100
        match = "✓" if emotion == detected else "→"
        print(f"   {match} {emotion:10s} → detected as {detected:10s} ({confidence:.1f}% confidence)")
    
    print("\n" + "="*60)
    print("  Note: The model detects emotions based on facial features.")
    print("  Simple drawings may not always match intended emotions perfectly.")
    print("  Real webcam faces will give more accurate results!")
    print("="*60)

if __name__ == "__main__":
    main()
