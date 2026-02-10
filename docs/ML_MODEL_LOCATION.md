# 🧠 Machine Learning Model Location Guide

## Model Storage Location

Your emotion detection models are stored in:

```
C:\Users\Admin\.deepface\weights\
```

---

## Current Models Installed

### 1. Facial Expression Model
**File:** `facial_expression_model_weights.h5`  
**Size:** 5.97 MB  
**Location:** `C:\Users\Admin\.deepface\weights\facial_expression_model_weights.h5`  
**Purpose:** Detects 7 emotions (happy, sad, angry, fear, surprise, disgust, neutral)  
**Last Updated:** February 2, 2026

---

## How DeepFace Works

### Model Architecture
```
Input Image (320x240)
    ↓
[Face Detection]
    ↓
[Feature Extraction - VGG-Face CNN]
    ↓
[Emotion Classification]
    ↓
Output: {emotion, confidence, score}
```

### Models Used:
1. **Face Detection:** RetinaFace (built-in)
2. **Emotion Recognition:** Facial Expression Model (5.97 MB)
3. **Architecture:** Convolutional Neural Network (CNN)

---

## Model Training Details

### Pre-trained Model Information:
- **Framework:** TensorFlow/Keras
- **Architecture:** Custom CNN
- **Training Dataset:** FER2013 (Facial Expression Recognition)
- **Classes:** 7 emotions
- **Input Shape:** 48x48 grayscale images
- **Output:** Emotion probabilities (softmax)

### Emotion Classes:
1. Angry
2. Disgust
3. Fear
4. Happy
5. Sad
6. Surprise
7. Neutral

---

## How Models Are Loaded

### In Your Project (app.py):

```python
from deepface import DeepFace

# When you call DeepFace.analyze():
result = DeepFace.analyze(
    img_path=img_array,
    actions=['emotion'],  # ← Uses emotion model
    enforce_detection=False,
    silent=True,
)
```

**What happens:**
1. DeepFace checks if model exists in `C:\Users\Admin\.deepface\weights\`
2. If exists → Loads from disk (fast)
3. If missing → Downloads from GitHub (requires internet once)
4. Model loads into memory (~6 MB RAM)
5. Inference runs (~650ms per frame)

---

## Model Files Breakdown

```
C:\Users\Admin\.deepface\
├── weights\
│   └── facial_expression_model_weights.h5  (5.97 MB) ← Main emotion model
└── (other model files will appear here if you use other DeepFace features)
```

### Additional Models (Optional):
If you enable face detection or face recognition, these will download:
- `retinaface.h5` (~1 MB) - Face detector
- `vgg_face_weights.h5` (~550 MB) - Face recognition
- `age_model_weights.h5` (~2 MB) - Age estimation
- `gender_model_weights.h5` (~2 MB) - Gender classification

**Your project only uses:** `facial_expression_model_weights.h5`

---

## Verifying Models Are Working

### Quick Check:
```bash
cd ai-service
python test_emotion.py
```

**Expected Output:**
```
✅ Health check passed!
✅ Emotion detection successful!
📊 Results:
   Dominant Emotion: happy
   Confidence: 72.8%
```

### Check Model File:
```bash
dir C:\Users\Admin\.deepface\weights
```

Should show:
```
facial_expression_model_weights.h5  (5.97 MB)
```

---

## Model Performance

### Accuracy:
- **On Test Set:** ~70-75% accuracy
- **In Real-World:** 60-80% (varies with lighting, face angle, etc.)

### Speed:
- **Processing Time:** ~650ms per frame
- **FPS:** ~1.5 frames per second
- **Memory Usage:** ~200-300 MB RAM

### Limitations:
- Works best with frontal faces
- Requires good lighting
- May struggle with:
  - Partial occlusion (masks, hands)
  - Extreme angles
  - Low resolution images
  - Multiple faces (picks first detected)

---

## Offline Operation

### ✅ Your System Works Offline Because:

1. **Models are pre-downloaded** to `C:\Users\Admin\.deepface\weights\`
2. **No API calls** - All processing happens locally
3. **No internet required** after initial setup

### First-Time Setup (Required Internet):
```python
# Run once to download model:
from deepface import DeepFace
DeepFace.analyze("test.jpg", actions=['emotion'])
```

This downloads `facial_expression_model_weights.h5` to your machine.

### After First Run:
- Internet NOT required ✅
- Model loads from disk ✅
- 100% offline operation ✅

---

## Model Update/Replacement

### If You Want to Use a Different Model:

**Option 1: Update DeepFace**
```bash
pip install --upgrade deepface
```

**Option 2: Use Custom Model**
```python
# In app.py, you could replace with custom model:
from keras.models import load_model
custom_model = load_model('my_emotion_model.h5')
```

**Option 3: Different Framework**
- Swap DeepFace with: FER, EmoPy, or custom TensorFlow model

---

## For Your College Review

### What to Say:

**"Where is the ML model?"**
> "The emotion detection model is stored locally in `C:\Users\Admin\.deepface\weights\` 
> as a 6MB HDF5 file. It's a pre-trained CNN based on the FER2013 dataset."

**"How does it work?"**
> "The model uses a Convolutional Neural Network to extract facial features and 
> classify them into 7 emotion categories. It processes each webcam frame in ~650ms 
> with 70-75% accuracy."

**"Is it online or offline?"**
> "Completely offline. The model was downloaded once during setup and now runs 
> locally. No API calls, no internet required during demos."

**"Can you show the model?"**
> "Yes, here it is: [Navigate to C:\Users\Admin\.deepface\weights\ in File Explorer]
> This 6MB file contains all the neural network weights for emotion classification."

---

## Model Technical Specs

```yaml
Model: facial_expression_model_weights.h5
Size: 5.97 MB
Format: Keras HDF5
Framework: TensorFlow 2.20.0
Backend: VGG-Face CNN architecture
Input: 48x48 grayscale face image
Output: 7-class probability distribution
Activation: Softmax (final layer)
Loss Function: Categorical Crossentropy
Optimizer: Adam
```

---

## Troubleshooting

### Model Not Found Error:
```
FileNotFoundError: facial_expression_model_weights.h5
```
**Solution:** Run with internet once to download

### Slow Predictions:
**Cause:** First run loads model into memory  
**Solution:** Normal, subsequent predictions are faster

### Low Accuracy:
**Cause:** Poor lighting or face angle  
**Solution:** Ensure good lighting, frontal face view

---

## 🎯 Quick Reference

| Aspect | Details |
|--------|---------|
| **Location** | `C:\Users\Admin\.deepface\weights\` |
| **File** | `facial_expression_model_weights.h5` |
| **Size** | 5.97 MB |
| **Type** | Pre-trained CNN |
| **Framework** | TensorFlow/Keras |
| **Offline** | ✅ Yes |
| **Accuracy** | 70-75% |
| **Speed** | ~650ms per frame |

---

**Your ML model is installed and working! 🎉**
