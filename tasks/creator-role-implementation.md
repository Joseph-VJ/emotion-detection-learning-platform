# Creator Role Implementation Plan

## Overview
Add a Creator role to EduQuest that allows content creators to upload and manage course videos, alongside existing admin and customer (student) roles.

## Role Definitions
- **Customer (Student)**: Learns from courses, watches videos, earns XP
- **Creator**: Uploads and manages their own course videos, views analytics for their content
- **Admin**: Full system access, manages all users and content

---

## Backend Changes

### 1. Update User Model
**File**: `server/models/User.sequelize.js`
- Add `'creator'` to the role ENUM
- Update validation to allow: `'student'`, `'creator'`, `'admin'`

### 2. Create Authorization Middleware
**File**: `server/middleware/authorize.js` (NEW)
- Create role-based authorization middleware
- Functions: `authorize(...roles)` - checks if user.role is in allowed roles
- Use with `protect` middleware for route protection

### 3. Implement File Upload System
**File**: `server/middleware/upload.js` (NEW)
- Configure Multer for video file uploads
- Allowed formats: mp4, webm, avi, mov
- Max file size: 500MB
- Storage directory: `server/uploads/videos/`
- Generate unique filenames to prevent conflicts

### 4. Create Creator-Specific API Routes
**File**: `server/routes/creator.js` (NEW)
- `POST /api/creator/upload-video` - Upload video file
- `POST /api/creator/missions` - Create mission (creator's content)
- `GET /api/creator/missions` - Get creator's own missions
- `PUT /api/creator/missions/:id` - Update creator's mission
- `DELETE /api/creator/missions/:id` - Delete creator's mission
- `GET /api/creator/analytics` - Get analytics for creator's content

### 5. Update Mission Routes
**File**: `server/routes/missions.js`
- Add role-based access control to POST endpoint
- Only admin and creator can create missions
- Update and delete operations restricted to content owners

### 6. Create Creator Controller
**File**: `server/controllers/creatorController.js` (NEW)
- `uploadVideo` - Handle video file upload
- `createMission` - Create new mission with uploaded video
- `getMyMissions` - Get creator's missions
- `updateMission` - Update creator's mission (with ownership check)
- `deleteMission` - Delete creator's mission (with ownership check)
- `getMyAnalytics` - Get analytics for creator's content

### 7. Update Seed Data
**File**: `server/seed.js`
- Add demo creator user
- Update some missions to be owned by creator

---

## Frontend Changes

### 1. Update API Client
**File**: `client/src/api.js`
- Add `creatorAPI` object with:
  - `uploadVideo(file)` - Upload video file
  - `createMission(data)` - Create mission
  - `getMyMissions()` - Get creator's missions
  - `updateMission(id, data)` - Update mission
  - `deleteMission(id)` - Delete mission
  - `getMyAnalytics()` - Get analytics

### 2. Update GameContext
**File**: `client/src/context/GameContext.jsx`
- Add `'creator'` to role checks
- Update role-based UI rendering logic
- Add creator-specific state if needed

### 3. Create Creator Dashboard Page
**File**: `client/src/pages/CreatorDashboard.jsx` (NEW)
- Overview of creator's content
- Quick stats (total courses, students, avg rating)
- Recent activity
- Quick upload button

### 4. Create Course Upload Page
**File**: `client/src/pages/CreatorCourseUpload.jsx` (NEW)
- Video upload form with:
  - Title input
  - Description textarea
  - Subject selector
  - Difficulty selector
  - Video file upload with progress
  - XP reward input
  - Prerequisites selector
- Upload progress indicator
- Preview functionality

### 5. Create Creator Content Management Page
**File**: `client/src/pages/CreatorContent.jsx` (NEW)
- List of creator's courses
- Edit/delete actions
- Status indicators (published/draft)
- Student engagement metrics

### 6. Create Creator Analytics Page
**File**: `client/src/pages/CreatorAnalytics.jsx` (NEW)
- Views, completions, engagement metrics
- Student emotion analysis
- Revenue/earnings if applicable

### 7. Update App.jsx Routing
**File**: `client/src/App.jsx`
- Add creator role checks
- Add new routes:
  - `creator-dashboard`
  - `creator-upload`
  - `creator-content`
  - `creator-analytics`
- Update navigation to include creator routes

### 8. Update Sidebar Component
**File**: `client/src/components/layout/Sidebar.jsx`
- Add creator navigation items
- Update role-based menu display

### 9. Update Navigation Component
**File**: `client/src/components/layout/Navigation.jsx`
- Add creator menu items
- Update role-based rendering

### 10. Create Video Upload Component
**File**: `client/src/components/video/VideoUploader.jsx` (NEW)
- Drag and drop upload
- File validation (type, size)
- Upload progress bar
- Preview after upload
- Error handling

---

## Database Schema Changes

### User Model Updates
```javascript
role: {
  type: DataTypes.ENUM('student', 'creator', 'admin'),
  defaultValue: 'student'
}
```

### Mission Model Updates
```javascript
// Add creator tracking
createdBy: {
  type: DataTypes.UUID,
  references: {
    model: 'Users',
    key: 'id'
  }
}
```

---

## Implementation Order

### Phase 1: Backend Foundation
1. Update User model with creator role
2. Create authorization middleware
3. Set up file upload with Multer
4. Create creator controller
5. Add creator routes
6. Update mission routes with authorization

### Phase 2: Frontend API & Context
1. Update api.js with creator endpoints
2. Update GameContext for creator role
3. Add creator routes to App.jsx

### Phase 3: Frontend Pages & Components
1. Create CreatorDashboard page
2. Create VideoUploader component
3. Create CreatorCourseUpload page
4. Create CreatorContent page
5. Create CreatorAnalytics page
6. Update Sidebar and Navigation

### Phase 4: Integration & Testing
1. Update seed data with demo creator
2. Test file upload functionality
3. Test role-based access control
4. Test creator workflows end-to-end

---

## UI/UX Considerations

### Creator Dashboard
- **Layout**: 80% clean / 20% game (between student and admin ratios)
- **Focus**: Content management efficiency
- **Features**: Quick stats, recent activity, easy upload access

### Upload Experience
- **Progress indicator** for large video files
- **Form validation** before upload
- **Preview** before publishing
- **Save as draft** option

### Content Management
- **Card-based layout** for courses
- **Quick actions** (edit, delete, view analytics)
- **Status badges** (published, draft, archived)

---

## Testing Checklist

### Backend
- [ ] Creator can register with creator role (or admin can assign)
- [ ] Creator can upload video files
- [ ] Creator can create missions with uploaded videos
- [ ] Creator can only edit/delete their own missions
- [ ] Students can view creator-published missions
- [ ] Admin has full access to all missions

### Frontend
- [ ] Creator login redirects to creator dashboard
- [ ] Creator navigation shows creator-specific items
- [ ] Upload form validates all fields
- [ ] Upload progress displays correctly
- [ ] Content list shows creator's missions
- [ ] Analytics page displays correct data

### Role-Based Access
- [ ] Students cannot access creator routes
- [ ] Creators cannot access admin-only routes
- [ ] Admin can access all routes

---

## Notes
- Video files will be stored locally in `server/uploads/videos/`
- Consider adding video compression/transcoding for optimization
- Consider adding content approval workflow for creators
- Consider adding revenue sharing model if applicable
