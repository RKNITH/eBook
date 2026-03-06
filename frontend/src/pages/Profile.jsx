import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Camera, Loader2, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authAPI, getErrorMessage } from '../services/api'
import Navbar from '../components/common/Navbar'
import toast from 'react-hot-toast'

const Profile = () => {
    const { user, updateUser, refreshUser } = useAuth()
    const fileRef = useRef(null)

    const [profileForm, setProfileForm] = useState({ name: user?.name || '', preferredLanguage: user?.preferredLanguage || 'en' })
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })
    const [loadingProfile, setLoadingProfile] = useState(false)
    const [loadingPw, setLoadingPw] = useState(false)
    const [loadingAvatar, setLoadingAvatar] = useState(false)

    const handleProfile = async (e) => {
        e.preventDefault()
        setLoadingProfile(true)
        try {
            await updateUser(profileForm)
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoadingProfile(false)
        }
    }

    const handlePassword = async (e) => {
        e.preventDefault()
        if (pwForm.newPassword.length < 6) return toast.error('New password must be at least 6 characters')
        setLoadingPw(true)
        try {
            const res = await authAPI.changePassword(pwForm)
            toast.success(res.data.message)
            setPwForm({ currentPassword: '', newPassword: '' })
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoadingPw(false)
        }
    }

    const handleAvatar = async (e) => {
        const file = e.target.files[0]
        if (!file) return
        if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB')
        setLoadingAvatar(true)
        try {
            const fd = new FormData()
            fd.append('avatar', file)
            await authAPI.updateAvatar(fd)
            await refreshUser()
            toast.success('Avatar updated')
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoadingAvatar(false)
        }
    }

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="page-title mb-8">Profile Settings</h1>

                {/* Avatar */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6 mb-4">
                    <h2 className="font-sans font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <User size={15} /> Account
                    </h2>

                    {/* Avatar upload */}
                    <div className="flex items-center gap-4 mb-6">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
                                {user?.avatar?.url ? (
                                    <img src={user.avatar.url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl font-display font-bold"
                                        style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                                        {user?.name?.[0]?.toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <button onClick={() => fileRef.current?.click()}
                                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center shadow-md"
                                style={{ background: 'var(--accent)', color: '#fff' }}>
                                {loadingAvatar ? <Loader2 size={10} className="animate-spin" /> : <Camera size={10} />}
                            </button>
                            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
                        </div>
                        <div>
                            <p className="font-sans font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
                            <p className="font-sans text-xs" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
                            <span className="tag text-xs mt-1 capitalize">{user?.role}</span>
                        </div>
                    </div>

                    <form onSubmit={handleProfile} className="space-y-4">
                        <div>
                            <label className="label">Display Name</label>
                            <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                                className="input-field" placeholder="Your name" />
                        </div>

                        <div>
                            <label className="label">Preferred Language</label>
                            <div className="flex gap-2">
                                {[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिन्दी' }].map(({ value, label }) => (
                                    <button key={value} type="button"
                                        onClick={() => setProfileForm(f => ({ ...f, preferredLanguage: value }))}
                                        className="flex-1 py-2 rounded-xl border text-sm font-sans font-medium transition-all"
                                        style={{
                                            borderColor: profileForm.preferredLanguage === value ? 'var(--accent)' : 'var(--border)',
                                            background: profileForm.preferredLanguage === value ? 'var(--accent-light)' : 'var(--bg-secondary)',
                                            color: profileForm.preferredLanguage === value ? 'var(--accent)' : 'var(--text-secondary)',
                                        }}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button type="submit" disabled={loadingProfile} className="btn-primary">
                            {loadingProfile ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            Save Changes
                        </button>
                    </form>
                </motion.div>

                {/* Password */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="card p-6">
                    <h2 className="font-sans font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <Lock size={15} /> Change Password
                    </h2>

                    <form onSubmit={handlePassword} className="space-y-4">
                        <div>
                            <label className="label">Current Password</label>
                            <input type="password" value={pwForm.currentPassword}
                                onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                                className="input-field" placeholder="Enter current password" />
                        </div>
                        <div>
                            <label className="label">New Password</label>
                            <input type="password" value={pwForm.newPassword}
                                onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                                className="input-field" placeholder="Min. 6 characters" />
                        </div>
                        <button type="submit" disabled={loadingPw} className="btn-primary">
                            {loadingPw ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
                            Update Password
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    )
}

export default Profile