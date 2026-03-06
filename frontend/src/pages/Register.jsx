import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

const Register = () => {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [form, setForm] = useState({ name: '', email: '', password: '', preferredLanguage: 'en' })
    const [showPw, setShowPw] = useState(false)
    const [loading, setLoading] = useState(false)

    const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const submit = async (e) => {
        e.preventDefault()
        if (!form.name || !form.email || !form.password) return toast.error('Please fill all fields')
        if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
        setLoading(true)
        try {
            await register(form)
            navigate('/dashboard')
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg-primary)' }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">

                <div className="flex items-center gap-2 mb-8">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                        <BookOpen size={16} className="text-white" />
                    </div>
                    <span className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Pustakālaya</span>
                </div>

                <h1 className="font-display text-3xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Create account</h1>
                <p className="font-sans text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--accent)' }} className="font-medium">Sign in</Link>
                </p>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="label">Full Name</label>
                        <input name="name" type="text" value={form.name} onChange={handle}
                            placeholder="Your name" className="input-field" autoComplete="name" />
                    </div>

                    <div>
                        <label className="label">Email</label>
                        <input name="email" type="email" value={form.email} onChange={handle}
                            placeholder="you@example.com" className="input-field" autoComplete="email" />
                    </div>

                    <div>
                        <label className="label">Password</label>
                        <div className="relative">
                            <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handle}
                                placeholder="Min. 6 characters" className="input-field pr-10" />
                            <button type="button" onClick={() => setShowPw(s => !s)}
                                className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="label">Preferred Language</label>
                        <div className="flex gap-2">
                            {[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिन्दी' }].map(({ value, label }) => (
                                <button key={value} type="button"
                                    onClick={() => setForm(f => ({ ...f, preferredLanguage: value }))}
                                    className="flex-1 py-2.5 rounded-xl border text-sm font-sans font-medium transition-all"
                                    style={{
                                        borderColor: form.preferredLanguage === value ? 'var(--accent)' : 'var(--border)',
                                        background: form.preferredLanguage === value ? 'var(--accent-light)' : 'var(--bg-secondary)',
                                        color: form.preferredLanguage === value ? 'var(--accent)' : 'var(--text-secondary)',
                                        fontFamily: value === 'hi' ? 'Noto Serif Devanagari, serif' : undefined,
                                    }}>
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                        {loading ? <><Loader2 size={15} className="animate-spin" /> Creating account…</> : 'Create account'}
                    </button>
                </form>
            </motion.div>
        </div>
    )
}

export default Register