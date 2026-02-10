"""
Test script to verify emotion detection is working
Creates a simple colored image and tests the AI service
"""
import requests
import base64
import io
from PIL import Image, ImageDraw, ImageFont
import numpy as np

def create_test_image(text="TEST"):
    """Create a simple test image with text"""
    # Create a 640x480 image with a face-like pattern
    img = Image.new('RGB', (640, 480), color='lightblue')
    draw = ImageDraw.Draw(img)
    
    # Draw a simple face
    # Head (circle)
    draw.ellipse([220, 100, 420, 300], fill='peachpuff', outline='black', width=3)
    
    # Eyes
    draw.ellipse([270, 160, 310, 200], fill='white', outline='black', width=2)
    draw.ellipse([330, 160, 370, 200], fill='white', outline='black', width=2)
    draw.ellipse([280, 170, 300, 190], fill='black')
    draw.ellipse([340, 170, 360, 190], fill='black')
    
    # Nose
    draw.polygon([(320, 200), (310, 240), (330, 240)], fill='tan', outline='black')
    
    # Mouth (smile)
    draw.arc([280, 220, 360, 280], start=0, end=180, fill='red', width=3)
    
    # Add text
    try:
        font = ImageFont.truetype("arial.ttf", 30)
    except:
        font = ImageFont.load_default()
    
    draw.text((260, 320), text, fill='black', font=font)
    
    return img

def image_to_base64(img):
    """Convert PIL Image to base64 string"""
    buffered = io.BytesIO()
    img.save(buffered, format="JPEG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    return f"data:image/jpeg;base64,{img_str}"

def test_emotion_api():
    """Test the emotion detection API"""
    print("🧪 Testing Emotion Detection AI Service...\n")
    
    # Test 1: Health check
    print("1️⃣ Testing health endpoint...")
    try:
        response = requests.get("http://localhost:5001/health", timeout=5)
        if response.status_code == 200:
            print("   ✅ Health check passed!")
            print(f"   Response: {response.json()}\n")
        else:
            print(f"   ❌ Health check failed: {response.status_code}\n")
            return
    except Exception as e:
        print(f"   ❌ Cannot connect to AI service: {e}")
        print("   Make sure the AI service is running on port 5001\n")
        return
    
    # Test 2: Analyze test image
    print("2️⃣ Creating and analyzing test image...")
    try:
        # Create test image
        test_img = create_test_image("HAPPY FACE")
        base64_img = image_to_base64(test_img)
        
        # Save the test image for reference
        test_img.save("test_face.jpg")
        print("   📸 Test image saved as 'test_face.jpg'")
        
        # Send to API
        print("   📤 Sending image to AI service...")
        response = requests.post(
            "http://localhost:5001/analyze",
            json={"image": base64_img},
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            print("   ✅ Emotion detection successful!\n")
            print("   📊 Results:")
            print(f"      Dominant Emotion: {result.get('emotion', 'N/A')}")
            print(f"      Confidence: {result.get('confidence', 0) * 100:.1f}%")
            print(f"      Engagement Score: {result.get('score', 0)}")
            print(f"      Processing Time: {result.get('processing_time', 0)}s")
            print(f"\n      All Emotions Detected:")
            for emotion, conf in result.get('all_emotions', {}).items():
                print(f"         {emotion}: {conf * 100:.1f}%")
            
            print("\n   🎯 Emotion Detection is WORKING! ✅")
        else:
            print(f"   ❌ API returned error: {response.status_code}")
            print(f"   Response: {response.text}\n")
            
    except Exception as e:
        print(f"   ❌ Error during analysis: {e}\n")

if __name__ == "__main__":
    print("=" * 60)
    print("  EduQuest AI - Emotion Detection Test")
    print("=" * 60 + "\n")
    test_emotion_api()
    print("\n" + "=" * 60)
    print("  Test Complete")
    print("=" * 60)
