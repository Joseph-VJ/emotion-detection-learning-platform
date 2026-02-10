# EduQuest AI Service

Emotion detection service using DeepFace for the EduQuest adaptive learning platform.

## Features

- 🎭 Real-time emotion detection from webcam frames
- 📊 Engagement scoring (0-1 scale)
- 🌐 CORS-enabled for React frontend
- 🚀 Simple REST API
- ⚡ Batch processing support
- 📦 Self-contained ML models (no external downloads needed)

## ML Model Location

The emotion detection model is stored locally in this project:

```
ai-service/models/
└── facial_expression_model_weights.h5  (5.97 MB)
```

**Model Details:**
- **Type:** Pre-trained CNN (Convolutional Neural Network)
- **Framework:** TensorFlow/Keras
- **Size:** 5.97 MB
- **Accuracy:** 70-75% on facial expressions
- **Emotions Detected:** 7 classes (happy, sad, angry, fear, surprise, disgust, neutral)
- **Offline:** ✅ Works without internet

## Emotion Mapping

Emotions are mapped to engagement scores:

| Emotion  | Score | Description          |
|----------|-------|---------------------|
| Happy    | 1.0   | Highly engaged      |
| Surprise | 0.8   | Very engaged        |
| Neutral  | 0.6   | Moderately engaged  |
| Sad      | 0.3   | Low engagement      |
| Fear     | 0.2   | Confused/Struggling |
| Angry    | 0.2   | Frustrated          |
| Disgust  | 0.1   | Very low engagement |

## API Endpoints

### POST /analyze
Analyze a single image.

**Request:**
```json
{
  "image": "data:image/jpeg;base64,/9j/4AAQ..."
}
```

**Response:**
```json
{
  "success": true,
  "trx_id": "uuid-string",
  "emotion": "happy",
  "confidence": 0.95,
  "score": 1.0,
  "all_emotions": {
    "happy": 0.95,
    "sad": 0.02,
    ...
  },
  "processing_time": 0.5
}
```

### POST /analyze-batch
Analyze multiple images at once.

### GET /health
Health check endpoint.

## Setup

### 1. Install Dependencies

```bash
cd ai-service
pip install -r requirements.txt
```

### 2. Download Model Weights (IMPORTANT!)

**⚠️ This requires internet connection - do this once before going offline!**

```bash
python download_weights.py
```

Or run the service once with internet:
```bash
python app.py
```

Then test with any image to trigger download.

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env if needed
```

### 4. Run the Service

```bash
python app.py
```

Service will start on `http://localhost:5001`

## Development

### Project Structure

```
ai-service/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── download_weights.py # Weight download utility
├── .env.example        # Environment template
└── README.md           # This file
```

### Testing

Test the service with curl:

```bash
curl -X POST http://localhost:5001/analyze \
  -H "Content-Type: application/json" \
  -d '{"image": "data:image/jpeg;base64,YOUR_BASE64_IMAGE"}'
```

## Integration with Frontend

The React frontend sends base64-encoded webcam frames to this service:

1. Capture frame from `react-webcam`
2. Convert to base64 JPEG
3. POST to `http://localhost:5001/analyze`
4. Use returned `emotion` and `score` for UI updates

## Offline Operation

After initial weight download, this service works 100% offline:
- No cloud APIs required
- All processing is local
- Perfect for exam/demo environments without internet

## Troubleshooting

### "ImportError: No module named 'deepface'"
```bash
pip install deepface
```

### "Failed to decode image"
Make sure you're sending properly base64-encoded images with the `data:image/jpeg;base64,` prefix.

### Model weights not found
Run the service once with internet to download weights to `~/.deepface/weights/`.

## License

MIT License - Part of EduQuest Project
