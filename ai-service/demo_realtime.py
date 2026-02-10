"""
Quick emotion detection demo - Shows how the system works in real-time
"""
import requests
import time

def test_realtime_emotion():
    """Test multiple emotions to show adaptive behavior"""
    print("🎭 Real-Time Emotion Detection Demo")
    print("=" * 60)
    print("\nThis simulates what happens during a classroom session:\n")
    
    # Read our test image
    import base64
    with open("test_face.jpg", "rb") as f:
        img_data = base64.b64encode(f.read()).decode()
        img_b64 = f"data:image/jpeg;base64,{img_data}"
    
    print("📹 Student is watching video...")
    print("🎥 Webcam captures frames every 5 seconds...\n")
    
    # Simulate 3 captures
    for i in range(1, 4):
        print(f"⏱️  Frame {i} (at {i*5} seconds):")
        print("   📸 Capturing webcam frame...")
        print("   🧠 Analyzing emotion...")
        
        try:
            response = requests.post(
                "http://localhost:5001/analyze",
                json={"image": img_b64},
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                emotion = result['emotion']
                score = result['score']
                confidence = result['confidence']
                
                print(f"   ✅ Detected: {emotion.upper()} (confidence: {confidence*100:.1f}%)")
                print(f"   📊 Engagement Score: {score}")
                
                # Show what the system does
                if emotion in ['fear', 'sad', 'angry']:
                    print(f"   ⚠️  LOW ENGAGEMENT DETECTED!")
                    if i >= 2:
                        print(f"   ⏸️  VIDEO PAUSED - Intervention triggered!")
                        print(f"   💬 Modal: 'You seem confused. Rewind 30s or Continue?'")
                elif emotion == 'happy':
                    print(f"   😊 Student is engaged! Continue playing...")
                elif emotion == 'neutral':
                    print(f"   😐 Moderate engagement. Monitoring...")
                    
            else:
                print(f"   ❌ Error: {response.status_code}")
                
        except Exception as e:
            print(f"   ❌ Connection error: {e}")
        
        print()
        time.sleep(1)  # Small delay for readability
    
    print("=" * 60)
    print("✅ Demo Complete!")
    print("\nKey Points:")
    print("1. Webcam captures frames every 5 seconds")
    print("2. AI analyzes emotion in ~650ms")
    print("3. System tracks engagement in real-time")
    print("4. Intervention triggers after 2 negative emotions")
    print("5. All data logged to database for instructor review")

if __name__ == "__main__":
    test_realtime_emotion()
