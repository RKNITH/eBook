import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Search, Library, LayoutDashboard, LogOut, User, Menu, X, Shield, Upload } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const Navbar = () => {
    const { user, logout, isAdmin, isAuthor } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    const isActive = (path) => location.pathname === path

    const navLinks = [
        { to: '/books', label: 'Browse', icon: Search },
        ...(user ? [
            { to: '/dashboard', label: 'Library', icon: Library },
        ] : []),
        ...(isAuthor ? [{ to: '/upload', label: 'Upload', icon: Upload }] : []),
        ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: Shield }] : []),
    ]

    return (
        <nav className="sticky top-0 z-50 border-b backdrop-blur-md" style={{ background: 'rgba(254,252,248,0.92)', borderColor: 'var(--border)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex items-center justify-between h-14">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                            <BookOpen size={14} className="text-white" />
                        </div>
                        <span className="font-display font-bold text-lg hidden sm:block" style={{ color: 'var(--text-primary)' }}>
                            Pustakālaya
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ to, label, icon: Icon }) => (
                            <Link key={to} to={to}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-sans font-medium transition-all"
                                style={{
                                    color: isActive(to) ? 'var(--accent)' : 'var(--text-secondary)',
                                    background: isActive(to) ? 'var(--accent-light)' : 'transparent',
                                }}>
                                <Icon size={14} />
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        {user ? (
                            <div className="relative">
                                <button onClick={() => setProfileOpen(p => !p)}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-sans transition-all"
                                    style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                                    {user.avatar?.url
                                        ? <img src={user.avatar.url} alt="" className="w-5 h-5 rounded-full object-cover" />
                                        : <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs" style={{ background: 'var(--accent)' }}>
                                            {user.name[0].toUpperCase()}
                                        </div>
                                    }
                                    <span className="hidden sm:block max-w-24 truncate">{user.name}</span>
                                </button>

                                <AnimatePresence>
                                    {profileOpen && (
                                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                                            className="absolute right-0 top-full mt-2 w-48 rounded-xl border shadow-lg overflow-hidden z-50"
                                            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                                            <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
                                                <p className="text-xs font-sans font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user.name}</p>
                                                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                                            </div>
                                            <Link to="/profile" onClick={() => setProfileOpen(false)}
                                                className="flex items-center gap-2 px-3 py-2.5 text-sm font-sans transition-colors hover:bg-opacity-50"
                                                style={{ color: 'var(--text-secondary)' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                <User size={14} /> Profile
                                            </Link>
                                            <button onClick={() => { logout(); setProfileOpen(false); navigate('/') }}
                                                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-sans transition-colors"
                                                style={{ color: '#e05555' }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#fff5f5'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                <LogOut size={14} /> Sign out
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link to="/login" className="btn-ghost text-xs px-3 py-1.5">Sign in</Link>
                                <Link to="/register" className="btn-primary text-xs px-3 py-1.5">Get started</Link>
                            </div>
                        )}

                        {/* Mobile hamburger */}
                        <button className="md:hidden p-1.5 rounded-lg" style={{ color: 'var(--text-secondary)' }}
                            onClick={() => setMenuOpen(m => !m)}>
                            {menuOpen ? <X size={18} /> : <Menu size={18} />}
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                <AnimatePresence>
                    {menuOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            className="md:hidden overflow-hidden border-t pb-3" style={{ borderColor: 'var(--border)' }}>
                            <div className="pt-2 flex flex-col gap-1">
                                {navLinks.map(({ to, label, icon: Icon }) => (
                                    <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-sans font-medium"
                                        style={{ color: isActive(to) ? 'var(--accent)' : 'var(--text-secondary)', background: isActive(to) ? 'var(--accent-light)' : 'transparent' }}>
                                        <Icon size={14} />{label}
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </nav>
    )
}

export default Navbar