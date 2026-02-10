from flask import Flask, jsonify, request
from flask_cors import CORS
import uuid
import time
import base64
import io
from PIL import Image
import numpy as np
import cv2

# Try importing advanced libraries, fallback gracefully
try:
    import mediapipe as mp
    MEDIAPIPE_AVAILABLE = True
except ImportError:
    MEDIAPIPE_AVAILABLE = False
    print("⚠️  MediaPipe not available - using basic detection")

try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
except ImportError:
    DEEPFACE_AVAILABLE = False
    print("⚠️  DeepFace not available - emotion detection disabled")

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176", "http://localhost:5177", "http://localhost:5178", "http://localhost:5179", "http://127.0.0.1:5173", "http://127.0.0.1:5178"])

# ======================
# CONFIGURATION
# ======================

EMOTION_SCORES = {
    "happy": 1.0,
    "surprise": 0.8,
    "neutral": 0.6,
    "sad": 0.3,
    "fear": 0.2,
    "angry": 0.2,
    "disgust": 0.1,
}

LEARNING_STATE_MAP = {
    'happy': 'engaged',
    'neutral': 'focused',
    'surprise': 'curious',
    'sad': 'confused',
    'fear': 'confused',
    'angry': 'frustrated',
    'disgust': 'bored'
}

# ======================
# STATE MANAGEMENT
# ======================

class EmotionState:
    """Maintain state for smart sampling"""
    def __init__(self):
        self.last_emotion = "neutral"
        self.last_confidence = 0.7
        self.last_analysis_time = 0
        self.face_stable_count = 0
        self.last_face_box = None

state = EmotionState()
ANALYSIS_INTERVAL = 3.0  # Analyze every 3 seconds max

# ======================
# MEDIAPIPE FACE DETECTION
# ======================

if MEDIAPIPE_AVAILABLE:
    mp_face_detection = mp.solutions.face_detection
    face_detection = mp_face_detection.FaceDetection(
        model_selection=0,
        min_detection_confidence=0.5
    )
    print("✅ MediaPipe initialized")

# ======================
# CORE FUNCTIONS
# ======================

def decode_base64_image(base64_string):
    """Decode base64 image string to numpy array"""
    try:
        if "base64," in base64_string:
            base64_string = base64_string.split("base64,")[1]

        img_data = base64.b64decode(base64_string)
        img = Image.open(io.BytesIO(img_data))

        if img.mode != "RGB":
            img = img.convert("RGB")

        img_array = np.array(img)
        return img_array
    except Exception as e:
        raise ValueError(f"Failed to decode image: {str(e)}")


def get_emotion_score(emotion):
    """Map emotion to engagement score (0-1)"""
    return EMOTION_SCORES.get(emotion.lower(), 0.5)


def mediapipe_detect_face(frame):
    """Ultra-fast face detection using MediaPipe"""
    if not MEDIAPIPE_AVAILABLE:
        return False, None, None
    
    try:
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = face_detection.process(rgb_frame)
        
        if results.detections:
            detection = results.detections[0]
            bbox = detection.location_data.relative_bounding_box
            h, w, _ = frame.shape
            
            x = int(bbox.xmin * w)
            y = int(bbox.ymin * h)
            width = int(bbox.width * w)
            height = int(bbox.height * h)
            
            # Add padding for better emotion capture
            padding = int(width * 0.2)
            x1 = max(0, x - padding)
            y1 = max(0, y - padding)
            x2 = min(w, x + width + padding)
            y2 = min(h, y + height + padding)
            
            face_crop = frame[y1:y2, x1:x2]
            return True, face_crop, (x1, y1, x2, y2)
    except Exception as e:
        print(f"MediaPipe detection error: {e}")
    
    return False, None, None


def analyze_emotion_smart(frame):
    """Smart emotion analysis with caching and sampling"""
    current_time = time.time()
    
    # Smart sampling: only analyze every N seconds
    if current_time - state.last_analysis_time < ANALYSIS_INTERVAL:
        return {
            "emotion": state.last_emotion,
            "learning_state": LEARNING_STATE_MAP.get(state.last_emotion, 'focused'),
            "score": state.last_confidence,
            "needs_intervention": state.last_confidence > 0.6 and state.last_emotion in ['sad', 'fear', 'angry', 'disgust'],
            "cached": True,
            "method": "cached"
        }
    
    if not DEEPFACE_AVAILABLE:
        return {
            "emotion": "neutral",
            "learning_state": "focused",
            "score": 0.7,
            "needs_intervention": False,
            "cached": False,
            "method": "fallback",
            "error": "DeepFace not available"
        }
    
    try:
        # Try MediaPipe face detection first (faster)
        has_face, face_crop, bbox = mediapipe_detect_face(frame)
        
        if has_face and face_crop is not None and face_crop.size > 0:
            # Check face stability
            if state.last_face_box:
                prev_x1, prev_y1, _, _ = state.last_face_box
                curr_x1, curr_y1, _, _ = bbox
                movement = abs(curr_x1 - prev_x1) + abs(curr_y1 - prev_y1)
                
                if movement > 50:
                    state.face_stable_count = 0
                    state.last_face_box = bbox
                    return {
                        "emotion": state.last_emotion,
                        "learning_state": LEARNING_STATE_MAP.get(state.last_emotion, 'focused'),
                        "score": state.last_confidence,
                        "needs_intervention": False,
                        "cached": True,
                        "method": "unstable_face"
                    }
                
                state.face_stable_count += 1
            
            state.last_face_box = bbox
            
            # Resize for faster processing
            if face_crop.shape[0] > 0 and face_crop.shape[1] > 0:
                analysis_frame = cv2.resize(face_crop, (224, 224))
            else:
                analysis_frame = cv2.resize(frame, (224, 224))
        else:
            # No face detected, downscale full frame
            analysis_frame = cv2.resize(frame, (224, 224))
        
        # Run DeepFace
        result = DeepFace.analyze(
            analysis_frame,
            actions=['emotion'],
            detector_backend='skip' if has_face else 'opencv',
            enforce_detection=False,
            silent=True
        )
        
        if isinstance(result, list):
            result = result[0]
        
        emotion = result['dominant_emotion']
        confidence = result['emotion'][emotion] / 100
        
        # Update state
        state.last_emotion = emotion
        state.last_confidence = confidence
        state.last_analysis_time = current_time
        
        return {
            "emotion": emotion,
            "learning_state": LEARNING_STATE_MAP.get(emotion, 'focused'),
            "score": round(confidence, 2),
            "needs_intervention": confidence > 0.6 and emotion in ['sad', 'fear', 'angry', 'disgust'],
            "cached": False,
            "method": "mediapipe+deepface" if has_face else "deepface_only"
        }
        
    except Exception as e:
        print(f"Analysis error: {e}")
        return {
            "emotion": state.last_emotion,
            "learning_state": LEARNING_STATE_MAP.get(state.last_emotion, 'focused'),
            "score": state.last_confidence,
            "needs_intervention": False,
            "cached": True,
            "method": "error_fallback",
            "error": str(e)[:100]
        }




# ======================
# FLASK ROUTES
# ======================

@app.route("/")
def index():
    return jsonify({
        "service": "EduQuest AI Emotion Detection (Hybrid Mode)",
        "version": "2.0.0",
        "features": {
            "mediapipe": MEDIAPIPE_AVAILABLE,
            "deepface": DEEPFACE_AVAILABLE,
            "smart_sampling": True,
            "fallback_mode": True
        },
        "endpoints": {
            "/analyze": "POST - Analyze emotion from base64 image",
            "/health": "GET - Health check",
            "/capabilities": "GET - Check available features"
        },
    })


@app.route("/health")
def health():
    return jsonify({
        "status": "OK",
        "service": "EduQuest AI",
        "timestamp": time.time(),
        "mediapipe": MEDIAPIPE_AVAILABLE,
        "deepface": DEEPFACE_AVAILABLE
    })


@app.route("/capabilities")
def capabilities():
    """Check what features are available"""
    return jsonify({
        "mediapipe_available": MEDIAPIPE_AVAILABLE,
        "deepface_available": DEEPFACE_AVAILABLE,
        "recommended_mode": "python" if (MEDIAPIPE_AVAILABLE and DEEPFACE_AVAILABLE) else "javascript",
        "analysis_interval": ANALYSIS_INTERVAL
    })


@app.route("/analyze", methods=["POST"])
def analyze():
    req = request.get_json()
    trx_id = str(uuid.uuid4())
    tic = time.time()

    # Validate request
    if not req or "image" not in req:
        return jsonify({
            "success": False,
            "error": 'Missing "image" field in request body'
        }), 400

    base64_image = req["image"]

    try:
        # Decode image
        img_array = decode_base64_image(base64_image)
        
        # Downscale if too large (performance optimization)
        if img_array.shape[0] > 480:
            scale = 480 / img_array.shape[0]
            new_width = int(img_array.shape[1] * scale)
            img_array = cv2.resize(img_array, (new_width, 480))

        # Analyze with smart sampling
        result = analyze_emotion_smart(img_array)
        
        toc = time.time()
        processing_time = round((toc - tic) * 1000, 2)

        response = {
            "success": True,
            "transaction_id": trx_id,
            "emotion": result["emotion"],
            "learning_state": result["learning_state"],
            "confidence": result["score"],
            "engagement_score": get_emotion_score(result["emotion"]),
            "needs_intervention": result["needs_intervention"],
            "cached": result.get("cached", False),
            "detection_method": result.get("method", "unknown"),
            "processing_time_ms": processing_time,
            "timestamp": time.time(),
        }
        
        if "error" in result:
            response["warning"] = result["error"]

        return jsonify(response)

    except ValueError as e:
        return jsonify({
            "success": False,
            "error": f"Image decoding failed: {str(e)}"
        }), 400
    except Exception as e:
        print(f"❌ Analysis error: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "fallback_emotion": "neutral",
            "fallback_score": 0.7
        }), 500


# ======================
# STARTUP
# ======================

if __name__ == "__main__":
    print("\n" + "="*60)
    print("✅ EDUQUEST AI SERVICE - HYBRID MODE")
    print("="*60)
    print(f"📦 MediaPipe: {'✅ Available' if MEDIAPIPE_AVAILABLE else '❌ Not Available'}")
    print(f"🧠 DeepFace: {'✅ Available' if DEEPFACE_AVAILABLE else '❌ Not Available'}")
    print(f"⚡ Smart Sampling: ✅ Enabled (every {ANALYSIS_INTERVAL}s)")
    print(f"🎯 Face Detection: {'MediaPipe (Fast)' if MEDIAPIPE_AVAILABLE else 'OpenCV (Basic)'}")
    print("="*60)
    
    if not DEEPFACE_AVAILABLE:
        print("⚠️  WARNING: DeepFace not available. Emotion detection will fallback.")
        print("   Install with: pip install deepface")
    
    print("\n🚀 Server starting at http://localhost:5001")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5001, threaded=True, debug=False)
