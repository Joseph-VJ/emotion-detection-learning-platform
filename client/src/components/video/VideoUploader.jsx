import React, { useState, useCallback } from 'react';

function VideoUploader({ onVideoUpload, existingVideo = null }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [uploadedVideo, setUploadedVideo] = useState(existingVideo);

  const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
  const ALLOWED_TYPES = ['video/mp4', 'video/webm', 'video/avi', 'video/quicktime'];

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only video files are allowed (mp4, webm, avi, mov)');
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('File size too large. Maximum size is 500MB');
      return false;
    }

    setError(null);
    return true;
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file) => {
    if (!validateFile(file)) {
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      // Simulate upload progress (in real app, this would come from the upload API)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Call the parent's upload function
      if (onVideoUpload) {
        const result = await onVideoUpload(file);
        clearInterval(progressInterval);
        setUploadProgress(100);

        if (result.success) {
          setUploadedVideo(result.data);
          setTimeout(() => {
            setUploading(false);
            setUploadProgress(0);
          }, 500);
        } else {
          setError(result.error || 'Upload failed');
          setUploading(false);
          setUploadProgress(0);
        }
      }
    } catch (err) {
      setError(err.message || 'Upload failed');
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemove = () => {
    setUploadedVideo(null);
    if (onVideoUpload) {
      onVideoUpload(null);
    }
  };

  if (uploadedVideo) {
    return (
      <div className="relative">
        <div className="bg-surface/50 rounded-xl border border-border/50 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-white font-medium">Video uploaded successfully</p>
                <p className="text-text-muted text-sm">{uploadedVideo.originalName || uploadedVideo.path}</p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="px-3 py-1 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              Remove
            </button>
          </div>

          {/* Video Preview */}
          {uploadedVideo.path && (
            <video
              src={`http://localhost:5000${uploadedVideo.path}`}
              controls
              className="w-full max-h-64 rounded-lg bg-black"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
          dragActive
            ? 'border-primary bg-primary/5'
            : 'border-border/50 hover:border-primary/50 bg-surface/30'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="video-upload"
          accept="video/*"
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />

        <div className="text-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            {uploading ? (
              <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
            ) : (
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            )}
          </div>

          {uploading ? (
            <div>
              <p className="text-white font-medium mb-2">Uploading video...</p>
              <div className="w-full max-w-xs mx-auto bg-surface rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-text-muted text-sm mt-2">{uploadProgress}%</p>
            </div>
          ) : (
            <div>
              <p className="text-white font-medium mb-1">
                {dragActive ? 'Drop your video here' : 'Drag and drop your video here'}
              </p>
              <p className="text-text-muted text-sm mb-4">or click to browse</p>
              <p className="text-text-muted text-xs">MP4, WebM, AVI, MOV • Max 500MB</p>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <p className="text-blue-400 text-xs">
          💡 Tip: For best results, use videos with clear audio and good lighting
        </p>
      </div>
    </div>
  );
}

export default VideoUploader;
