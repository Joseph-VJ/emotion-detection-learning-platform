# EduQuest Backend Server

Node.js + Express + MongoDB backend for the EduQuest adaptive learning platform.

## Features

- 🔐 JWT Authentication (Register/Login)
- 📚 Mission Management
- 😊 Emotion Logging & Analytics
- 🎮 Gamification (XP, Levels, Streaks)
- 📊 Engagement Statistics
- 🌐 CORS Enabled for React Frontend

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT (jsonwebtoken)
- **Security**: bcryptjs

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgotPassword` - Request password reset
- `PUT /api/auth/resetPassword/:token` - Reset password

### Missions
- `GET /api/missions` - Get all missions
- `GET /api/missions/:id` - Get single mission
- `GET /api/missions/subject/:subject` - Get missions by subject
- `POST /api/missions` - Create mission (admin)

### Engagement
- `POST /api/engagement/log` - Log emotion data
- `GET /api/engagement/mission/:missionId` - Get logs for mission
- `GET /api/engagement/stats/:missionId` - Get emotion stats
- `GET /api/engagement/summary` - Get user summary

### Health
- `GET /health` - Health check

## Setup

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/eduquest
JWT_SECRET=your_secret_key
```

### 3. Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB locally and start
mongod
```

**Option B: MongoDB Atlas**
1. Create account at mongodb.com
2. Create cluster and database
3. Copy connection string to `.env`

### 4. Run the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will run on `http://localhost:5000`

## Project Structure

```
server/
├── config/
│   └── db.js              # MongoDB connection
├── middleware/
│   ├── auth.js            # JWT authentication
│   └── error.js           # Error handler
├── models/
│   ├── User.js            # User model with gamification
│   ├── Mission.js         # Mission/Course model
│   └── EngagementLog.js   # Emotion tracking
├── routes/
│   ├── auth.js            # Auth routes
│   ├── missions.js        # Mission routes
│   └── engagement.js      # Engagement routes
├── .env.example           # Environment template
├── package.json           # Dependencies
├── server.js              # Entry point
└── README.md              # This file
```

## User Model (Gamification)

Users have gamification fields:
- `xp` - Experience points
- `level` - Current level (calculated from XP)
- `streak` - Consecutive login days
- `achievements` - Unlocked badges
- `totalWatchTime` - Video watch time
- `missionsCompleted` - Completed missions

### Level Formula
```
Level = floor(XP / 1000) + 1
```

### XP Rewards
- Complete mission: +100 XP
- Daily streak: +50 XP
- Good engagement: +25 XP

## Integration with Frontend

The React frontend (running on `:5173`) connects to this backend:

1. **Login Flow**:
   - POST `/api/auth/login`
   - Store JWT token
   - Update streak on login

2. **Dashboard**:
   - GET `/api/missions` - Load available missions
   - GET `/api/engagement/summary` - Load stats

3. **Classroom**:
   - POST `/api/engagement/log` - Save emotion data
   - Track video progress

## Sample Data

### Create Sample Missions

```javascript
// POST /api/missions
{
  "title": "Introduction to Algebra",
  "description": "Learn the basics of algebraic expressions",
  "subject": "Mathematics",
  "difficulty": "Beginner",
  "videoUrl": "/lesson1.mp4",
  "duration": 15,
  "xpReward": 100,
  "order": 1
}
```

## Development Tips

### Test with Postman/curl

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

**Get Missions (with auth):**
```bash
curl http://localhost:5000/api/missions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Common Issues

**"Cannot connect to MongoDB"**
- Check MongoDB is running: `mongod`
- Verify MONGO_URI in .env

**"CORS error"**
- Backend CORS is configured for `:5173`
- Check client is running on correct port

**"JWT verification failed"**
- Ensure JWT_SECRET matches
- Check token hasn't expired

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGO_URI | MongoDB connection | mongodb://localhost:27017/eduquest |
| JWT_SECRET | JWT signing key | required |
| JWT_EXPIRE | Token expiry (hours) | 24 |
| NODE_ENV | Environment | development |

## License

MIT License - Part of EduQuest Project
