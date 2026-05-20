import api from './axios'

export const dashboardApi = {
  get: () => api.get('/dashboard'),
}

export const projectsApi = {
  getAll: (params) => api.get('/projects', { params }),
  getOne: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  aiGenerate: () => api.post('/projects/ai-generate'),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
}

export const drillsApi = {
  getAll: (params) => api.get('/drills', { params }),
  getNew: (category, difficulty) => api.get('/drills/new', { params: { category, difficulty } }),
  complete: (id, selectedAnswer, timeTaken) =>
    api.post(`/drills/${id}/complete`, { selectedAnswer, timeTaken }),
}

export const fieldLogsApi = {
  getAll: (params) => api.get('/field-logs', { params }),
  create: (data) => api.post('/field-logs', data),
  update: (id, data) => api.put(`/field-logs/${id}`, data),
  delete: (id) => api.delete(`/field-logs/${id}`),
  getAiFeedback: () => api.get('/field-logs/ai-feedback'),
}

export const skillsApi = {
  getAll: () => api.get('/skills'),
}

export const certificationsApi = {
  getAll: () => api.get('/certifications'),
}

export const leaderboardApi = {
  get: (page = 0, size = 20) => api.get('/leaderboard', { params: { page, size } }),
}

export const chatbotApi = {
  sendMessage: (data) => api.post('/chatbot/message', data),
}

export const paymentsApi = {
  createOrder: (certificationId) => api.post('/payments/create-order', { certificationId }),
  verify: (data) => api.post('/payments/verify', data),
  getConfig: () => api.get('/payments/config'),
}
