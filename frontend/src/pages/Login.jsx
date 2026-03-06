import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

const Login = () => {
    const { login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = location.state?.from?.pathname || '/dashboard'

    const [form, setForm] = useState({ email: '', password: '' })
    const [showPw, setShowPw] = useState(false)
    const [loading, setLoading] = useState(false)

    const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const submit = async (e) => {
        e.preventDefault()
        if (!form.email || !form.password) return toast.error('Please fill all fields')
        setLoading(true)
        try {
            await login(form)
            navigate(from, { replace: true })
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
            {/* Left panel */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-16 relative overflow-hidden"
                style={{ background: 'var(--accent)', color: '#fff' }}>
                <div className="absolute inset-0 opacity-10">
                    {Array(6).fill(0).map((_, i) => (
                        <div key={i} className="absolute rounded-full border-2 border-white"
                            style={{ width: `${200 + i * 80}px`, height: `${200 + i * 80}px`, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                    ))}
                </div>
                <div className="relative z-10">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-8"
                        style={{ background: 'rgba(255,255,255,0.2)' }}>
                        <BookOpen size={24} className="text-white" />
                    </div>
                    <h2 className="font-display text-4xl font-bold mb-4">Welcome back,<br />reader.</h2>
                    <p className="font-body text-lg opacity-80">Your library, highlights, and progress are waiting.</p>

                    <div className="mt-12 space-y-4">
                        {['PDF & EPUB reading', 'LaTeX math rendering', 'Hindi & English support', 'Highlights and annotations'].map(f => (
                            <div key={f} className="flex items-center gap-3 opacity-80">
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                <p className="font-sans text-sm">{f}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right panel */}
            <div className="flex-1 flex items-center justify-center p-6">
                <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md">

                    <div className="lg:hidden flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                            <BookOpen size={16} className="text-white" />
                        </div>
                        <span className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Pustakālaya</span>
                    </div>

                    <h1 className="font-display text-3xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Sign in</h1>
                    <p className="font-sans text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
                        Don't have an account? <Link to="/register" style={{ color: 'var(--accent)' }} className="font-medium">Create one</Link>
                    </p>

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="label">Email</label>
                            <input name="email" type="email" value={form.email} onChange={handle}
                                placeholder="you@example.com" className="input-field" autoComplete="email" />
                        </div>

                        <div>
                            <label className="label">Password</label>
                            <div className="relative">
                                <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handle}
                                    placeholder="••••••••" className="input-field pr-10" autoComplete="current-password" />
                                <button type="button" onClick={() => setShowPw(s => !s)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                    style={{ color: 'var(--text-muted)' }}>
                                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                            {loading ? <><Loader2 size={15} className="animate-spin" /> Signing in…</> : 'Sign in'}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    )
}

export default Login