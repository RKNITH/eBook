import axios from 'axios'
import toast from 'react-hot-toast'

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 30000,
})

// ── Request interceptor: attach JWT token ────────────────────────────
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) config.headers.Authorization = `Bearer ${token}`
        return config
    },
    (error) => Promise.reject(error)
)

// ── Response interceptor: handle 401 globally ───────────────────────
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

// ── Helper to extract error message ─────────────────────────────────
export const getErrorMessage = (error) =>
    error.response?.data?.message || error.message || 'Something went wrong'

// ════════════════════════════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════════════════════════════
export const authAPI = {
    register: (data) => API.post('/auth/register', data),
    login: (data) => API.post('/auth/login', data),
    getMe: () => API.get('/auth/me'),
    updateProfile: (data) => API.put('/auth/update-profile', data),
    changePassword: (data) => API.put('/auth/change-password', data),
    updateAvatar: (formData) =>
        API.put('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
    updateReaderSettings: (data) => API.patch('/auth/reader-settings', data),
}

// ════════════════════════════════════════════════════════════════════
// BOOKS
// ════════════════════════════════════════════════════════════════════
export const bookAPI = {
    getAll: (params) => API.get('/books', { params }),
    getById: (id) => API.get(`/books/${id}`),
    getPopular: (limit = 10) => API.get('/books/popular', { params: { limit } }),
    getByCategory: (category, params) => API.get(`/books/category/${category}`, { params }),
    create: (formData) =>
        API.post('/books', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
    update: (id, formData) =>
        API.put(`/books/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
    delete: (id) => API.delete(`/books/${id}`),
    approve: (id) => API.patch(`/books/${id}/approve`),
    getPending: () => API.get('/books/admin/pending'),
}

// ════════════════════════════════════════════════════════════════════
// LIBRARY
// ════════════════════════════════════════════════════════════════════
export const libraryAPI = {
    getLibrary: () => API.get('/library'),
    addBook: (bookId) => API.post(`/library/${bookId}`),
    removeBook: (bookId) => API.delete(`/library/${bookId}`),
    toggleFavorite: (bookId) => API.patch(`/library/${bookId}/favorite`),
    getFavorites: () => API.get('/library/favorites'),
    getRecent: (limit = 10) => API.get('/library/recent', { params: { limit } }),
    getStats: () => API.get('/library/stats'),
    getProgress: (bookId) => API.get(`/library/${bookId}/progress`),
    updateProgress: (bookId, data) => API.put(`/library/${bookId}/progress`, data),
}

// ════════════════════════════════════════════════════════════════════
// INTERACTIONS (Highlights / Notes / Bookmarks)
// ════════════════════════════════════════════════════════════════════
export const interactionAPI = {
    getAllAnnotations: (bookId, params) => API.get(`/interactions/${bookId}/all`, { params }),
    getPageAnnotations: (bookId, page) => API.get(`/interactions/${bookId}/page/${page}`),
    getUserAnnotations: (params) => API.get('/interactions/all', { params }),
    createHighlight: (bookId, data) => API.post(`/interactions/${bookId}/highlights`, data),
    createNote: (bookId, data) => API.post(`/interactions/${bookId}/notes`, data),
    createBookmark: (bookId, data) => API.post(`/interactions/${bookId}/bookmarks`, data),
    updateAnnotation: (annotationId, data) => API.put(`/interactions/${annotationId}`, data),
    deleteAnnotation: (annotationId) => API.delete(`/interactions/${annotationId}`),
    deleteBookmarkByPage: (bookId, page) => API.delete(`/interactions/${bookId}/bookmarks/page/${page}`),
}

export default API