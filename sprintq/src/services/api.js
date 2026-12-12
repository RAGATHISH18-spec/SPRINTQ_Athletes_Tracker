import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'sprintq_token'
export const USER_STORAGE_KEY = 'sprintq_user'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem(USER_STORAGE_KEY)
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the SprintQ backend server. Make sure it is running on port 5000.'
        : error.message || 'Request failed')

    return Promise.reject(new Error(message))
  },
)

export const authApi = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    return data
  },
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    return data
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me')
    return data
  },
}

export const athletesApi = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/athletes', { params })
    return data
  },
  create: async (payload) => {
    const { data } = await api.post('/athletes', payload)
    return data
  },
  getById: async (id) => {
    const { data } = await api.get(`/athletes/${id}`)
    return data
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/athletes/${id}`, payload)
    return data
  },
}

export const teamApi = {
  getTeam: async () => {
    const { data } = await api.get('/team')
    return data
  },
}

export const attendanceApi = {
  mark: async (payload) => {
    const { data } = await api.post('/attendance', payload)
    return data
  },
  getAll: async (params = {}) => {
    const { data } = await api.get('/attendance', { params })
    return data
  },
  getMy: async () => {
    const { data } = await api.get('/attendance/my')
    return data
  },
  getById: async (id) => {
    const { data } = await api.get(`/attendance/${id}`)
    return data
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/attendance/${id}`, payload)
    return data
  },
}

export const workoutsApi = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/workouts', { params })
    return data
  },
  getById: async (id) => {
    const { data } = await api.get(`/workouts/${id}`)
    return data
  },
  create: async (payload) => {
    const { data } = await api.post('/workouts', payload)
    return data
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/workouts/${id}`, payload)
    return data
  },
  remove: async (id) => {
    const { data } = await api.delete(`/workouts/${id}`)
    return data
  },
}

export const timeTrialsApi = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/timetrials', { params })
    return data
  },
  getMy: async () => {
    const { data } = await api.get('/timetrials/my')
    return data
  },
  getByAthlete: async (athleteId) => {
    const { data } = await api.get(`/timetrials/athlete/${athleteId}`)
    return data
  },
  create: async (payload) => {
    const { data } = await api.post('/timetrials', payload)
    return data
  },
}

export const eventsApi = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/events', { params })
    return data
  },
  getById: async (id) => {
    const { data } = await api.get(`/events/${id}`)
    return data
  },
  create: async (payload) => {
    const { data } = await api.post('/events', payload)
    return data
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/events/${id}`, payload)
    return data
  },
  remove: async (id) => {
    const { data } = await api.delete(`/events/${id}`)
    return data
  },
}

export default api
