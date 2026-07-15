import axios from 'axios'

const api = axios.create({
  baseURL: 'https://tahadi-backend.onrender.com/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
})

// Auth
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)
export const logout = () => api.post('/auth/logout')
export const getMe = () => api.get('/auth/me')
export const getAuthStatus = () => api.get('/auth/status')

// Tasks — persistent, no date filter
export const getTasks = () => api.get('/tasks')
export const createTask = (data) => api.post('/tasks', data)
export const completeTask = (taskId) => api.post(`/tasks/${taskId}/complete`)
export const deleteTask = (taskId) => api.delete(`/tasks/${taskId}`)

// Dashboard
export const getDashboard = () => api.get('/dashboard')

// Leaderboard
export const getLeaderboard = () => api.get('/leaderboard')

// Stats
export const getStats = () => api.get('/stats')
export const getCalendar = () => api.get('/calendar')

// Achievements
export const getAchievements = () => api.get('/achievements')

// Notifications
export const getNotifications = () => api.get('/notifications')
export const markNotificationsRead = () => api.post('/notifications/read')

// Profile
export const updateProfile = (data) => api.put('/profile', data)

export default api
