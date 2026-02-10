import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';
const AI_BASE_URL = 'http://localhost:5001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const aiApi = axios.create({
  baseURL: AI_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (data) => api.post('/auth/forgotPassword', data),
  resetPassword: (token, data) => api.put(`/auth/resetPassword/${token}`, data),
};

export const missionAPI = {
  getAll: (params) => api.get('/missions', { params }),
  getById: (id) => api.get(`/missions/${id}`),
  complete: (id) => api.post(`/missions/${id}/complete`),
  create: (data) => api.post('/missions', data),
  update: (id, data) => api.put(`/missions/${id}`, data),
  delete: (id) => api.delete(`/missions/${id}`),
};

export const missionsAPI = {
  getAll: (params) => api.get('/missions', { params }),
  getById: (id) => api.get(`/missions/${id}`),
  complete: (id) => api.post(`/missions/${id}/complete`),
  getBySubject: (subject) => api.get(`/missions/subject/${subject}`),
  create: (data) => api.post('/missions', data),
  update: (id, data) => api.put(`/missions/${id}`, data),
  delete: (id) => api.delete(`/missions/${id}`),
};

export const engagementAPI = {
  log: (data) => api.post('/engagement/log', data),
  getByMission: (missionId) => api.get(`/engagement/mission/${missionId}`),
  getStats: (missionId) => api.get(`/engagement/stats/${missionId}`),
  getSummary: () => api.get('/engagement/summary'),
};

export const aiAPI = {
  analyze: (image) => aiApi.post('/analyze', { image }),
  analyzeBatch: (images) => aiApi.post('/analyze-batch', { images }),
  health: () => aiApi.get('/health'),
};

// New API endpoints for enhanced features
export const achievementsAPI = {
  getAll: (params) => api.get('/achievements', { params }),
  getUserAchievements: () => api.get('/achievements/user'),
  getProgress: (id) => api.get(`/achievements/progress/${id}`),
  unlock: (id) => api.post(`/achievements/unlock/${id}`),
  toggleShowcase: (id) => api.put(`/achievements/showcase/${id}`),
};

export const socialAPI = {
  getLeaderboard: (params) => api.get('/social/leaderboard', { params }),
  getFriends: () => api.get('/social/friends'),
  getFriendRequests: () => api.get('/social/friend-requests'),
  sendFriendRequest: (userId) => api.post(`/social/friends/request/${userId}`),
  acceptFriendRequest: (id) => api.put(`/social/friends/accept/${id}`),
  removeFriend: (id) => api.delete(`/social/friends/${id}`),
  getUserProfile: (userId) => api.get(`/social/profile/${userId}`),
  searchUsers: (q) => api.get('/social/users/search', { params: { q } }),
  sendMessage: (data) => api.post('/social/messages', data),
  getMessages: (params) => api.get('/social/messages', { params }),
};

export const leaderboardAPI = {
  get: (params) => api.get('/social/leaderboard', { params }),
};

export const challengesAPI = {
  getDaily: () => api.get('/challenges/daily'),
  getWeekly: () => api.get('/challenges/weekly'),
  complete: (id, data) => api.post(`/challenges/complete/${id}`, data),
  claimReward: (id) => api.post(`/challenges/claim/${id}`),
  getProgress: () => api.get('/challenges/progress'),
  updateProgress: (id, data) => api.put(`/challenges/progress/${id}`, data),
};

export const shopAPI = {
  getItems: (params) => api.get('/shop/items', { params }),
  purchase: (id) => api.post(`/shop/purchase/${id}`),
  getInventory: () => api.get('/shop/inventory'),
  equip: (id) => api.put(`/shop/equip/${id}`),
  unequip: (id) => api.put(`/shop/unequip/${id}`),
};

export const journalAPI = {
  getNotes: (missionId) => api.get(`/journal/notes/${missionId}`),
  getAllNotes: (params) => api.get('/journal/notes', { params }),
  createNote: (data) => api.post('/journal/notes', data),
  updateNote: (id, data) => api.put(`/journal/notes/${id}`, data),
  deleteNote: (id) => api.delete(`/journal/notes/${id}`),
  addScreenshot: (id, formData) => api.post(`/journal/notes/${id}/screenshot`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
  }),
  export: (params) => api.get('/journal/export', { params }),
};

export const clansAPI = {
  getAll: (params) => api.get('/clans', { params }),
  getById: (id) => api.get(`/clans/${id}`),
  create: (data) => api.post('/clans', data),
  join: (id) => api.post(`/clans/${id}/join`),
  leave: (id) => api.post(`/clans/${id}/leave`),
  getMembers: (id) => api.get(`/clans/${id}/members`),
  promote: (id, userId) => api.put(`/clans/${id}/promote/${userId}`),
  sendMessage: (id, data) => api.post(`/clans/${id}/message`, data),
  getMessages: (id) => api.get(`/clans/${id}/messages`),
};

export const minigamesAPI = {
  submitScore: (gameType, data) => api.post(`/minigames/${gameType}/score`, data),
  getLeaderboard: (gameType, params) => api.get(`/minigames/${gameType}/leaderboard`, { params }),
  getPersonalBest: () => api.get('/minigames/personal-best'),
  getRecent: (params) => api.get('/minigames/recent', { params }),
};

export const analyticsAPI = {
  getPersonal: (params) => api.get('/analytics/personal', { params }),
  getEmotions: (params) => api.get('/analytics/emotions', { params }),
  getLearningTime: (params) => api.get('/analytics/learning-time', { params }),
  export: (params) => api.get('/analytics/export', { params }),
  getAdminReports: async (params) => {
    const response = await api.get('/admin/reports', { params });
    return response.data?.data || response.data;
  },
  exportReports: async (params) => {
    const response = await api.get('/admin/reports/export', {
      params,
      responseType: 'blob'
    });
    return response.data;
  },
};

// Customer role APIs
export const customerAPI = {
  getOverview: () => api.get('/customer/overview'),
  getLearningPlan: () => api.get('/customer/learning-plan'),
  upsertLearningPlan: (data) => api.put('/customer/learning-plan', data),
  getSessionReplay: (missionId) => api.get(`/customer/session-replay/${missionId}`),
  generateRevisionTasks: (data) => api.post('/customer/revision-lab/generate', data),
  getRevisionTasks: (params) => api.get('/customer/revision-lab/tasks', { params }),
  updateRevisionTask: (id, data) => api.patch(`/customer/revision-lab/tasks/${id}`, data),
  getStudyRooms: (params) => api.get('/customer/study-rooms', { params }),
  createStudyRoom: (data) => api.post('/customer/study-rooms', data),
  joinStudyRoom: (id) => api.post(`/customer/study-rooms/${id}/join`),
  getCertificates: () => api.get('/customer/certificates'),
  downloadCertificate: (id) => api.get(`/customer/certificates/${id}/download`, { responseType: 'blob' }),
};

// Admin role APIs
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),
  resetUserProgress: (id) => api.post(`/admin/users/${id}/reset-progress`),
  getCreatorApplications: (params) => api.get('/admin/creator-applications', { params }),
  reviewCreatorApplication: (id, data) => api.patch(`/admin/creator-applications/${id}`, data),
  getReviewQueue: (params) => api.get('/admin/review-queue', { params }),
  reviewMissionDecision: (missionId, decision) => api.patch(`/admin/review-queue/${missionId}/decision`, { decision }),
  addReviewComment: (missionId, data) => api.post(`/admin/review-queue/${missionId}/comments`, data),
  getModerationFlags: (params) => api.get('/admin/moderation/flags', { params }),
  updateModerationFlag: (id, data) => api.patch(`/admin/moderation/flags/${id}`, data),
  getEvents: () => api.get('/admin/events'),
  createEvent: (data) => api.post('/admin/events', data),
  updateEvent: (id, data) => api.put(`/admin/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/admin/events/${id}`),
  getReports: (params) => api.get('/admin/reports', { params }),
  exportReports: (params) => api.get('/admin/reports/export', { params, responseType: 'blob' }),
};

// Creator API endpoints for course creation and management
export const creatorAPI = {
  submitApplication: (data) => api.post('/creator/application', data),
  getApplication: (params) => api.get('/creator/application', { params }),

  // Upload video file
  uploadVideo: (file) => {
    const formData = new FormData();
    formData.append('video', file);
    return api.post('/creator/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Create mission with video
  createMission: (data) => api.post('/creator/missions', data),

  // Get creator's missions
  getMyMissions: (params) => api.get('/creator/missions', { params }),

  // Update mission
  updateMission: (id, data) => api.put(`/creator/missions/${id}`, data),

  // Delete mission
  deleteMission: (id) => api.delete(`/creator/missions/${id}`),

  // Submit mission for review workflow
  submitMissionForReview: (id) => api.post(`/creator/missions/${id}/submit-review`),

  // Submission and feedback flow
  getMySubmissions: (params) => api.get('/creator/submissions', { params }),
  getSubmissionFeedback: (id) => api.get(`/creator/submissions/${id}/feedback`),
  resubmitSubmission: (id, data) => api.post(`/creator/submissions/${id}/resubmit`, data),

  // Get creator analytics
  getMyAnalytics: () => api.get('/creator/analytics'),
};

export default api;
