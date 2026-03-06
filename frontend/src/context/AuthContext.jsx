import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI, getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // On mount: restore session from localStorage
    useEffect(() => {
        const token = localStorage.getItem('token')
        if (token) {
            authAPI.getMe()
                .then((res) => setUser(res.data.user))
                .catch(() => {
                    localStorage.removeItem('token')
                    localStorage.removeItem('user')
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const register = useCallback(async (data) => {
        const res = await authAPI.register(data)
        localStorage.setItem('token', res.data.token)
        setUser(res.data.user)
        toast.success(res.data.message)
        return res.data
    }, [])

    const login = useCallback(async (data) => {
        const res = await authAPI.login(data)
        localStorage.setItem('token', res.data.token)
        setUser(res.data.user)
        toast.success(res.data.message)
        return res.data
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        toast.success('Logged out successfully')
    }, [])

    const updateUser = useCallback(async (data) => {
        const res = await authAPI.updateProfile(data)
        setUser(res.data.user)
        toast.success(res.data.message)
        return res.data
    }, [])

    const updateReaderSettings = useCallback(async (settings) => {
        const res = await authAPI.updateReaderSettings(settings)
        setUser(prev => ({ ...prev, readerSettings: res.data.readerSettings }))
        return res.data
    }, [])

    const refreshUser = useCallback(async () => {
        const res = await authAPI.getMe()
        setUser(res.data.user)
        return res.data.user
    }, [])

    const isAdmin = user?.role === 'admin'
    const isAuthor = user?.role === 'author' || user?.role === 'admin'

    return (
        <AuthContext.Provider value={{
            user, loading, isAdmin, isAuthor,
            register, login, logout,
            updateUser, updateReaderSettings, refreshUser,
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
    return ctx
}