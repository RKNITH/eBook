import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Library, Clock, Heart, BarChart3, BookOpen, Loader2 } from 'lucide-react'
import { libraryAPI, getErrorMessage } from '../services/api'
import BookCard from '../components/library/BookCard'
import { BookCardSkeleton } from '../components/common/Spinner'
import Navbar from '../components/common/Navbar'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const TABS = [
    { key: 'library', label: 'My Library', icon: Library },
    { key: 'recent', label: 'Recently Read', icon: Clock },
    { key: 'favorites', label: 'Favorites', icon: Heart },
]

const Dashboard = () => {
    const { user } = useAuth()
    const [tab, setTab] = useState('library')
    const [library, setLibrary] = useState([])
    const [recent, setRecent] = useState([])
    const [favorites, setFavorites] = useState([])
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadAll = async () => {
            setLoading(true)
            try {
                const [libRes, recRes, favRes, statsRes] = await Promise.all([
                    libraryAPI.getLibrary(),
                    libraryAPI.getRecent(),
                    libraryAPI.getFavorites(),
                    libraryAPI.getStats(),
                ])
                setLibrary(libRes.data.library)
                setRecent(recRes.data.recentBooks)
                setFavorites(favRes.data.favorites)
                setStats(statsRes.data.stats)
            } catch (err) {
                toast.error(getErrorMessage(err))
            } finally {
                setLoading(false)
            }
        }
        loadAll()
    }, [])

    const handleFavorite = async (bookId) => {
        try {
            const res = await libraryAPI.toggleFavorite(bookId)
            // Refresh library
            const libRes = await libraryAPI.getLibrary()
            setLibrary(libRes.data.library)
            const favRes = await libraryAPI.getFavorites()
            setFavorites(favRes.data.favorites)
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    const currentItems = tab === 'library' ? library : tab === 'recent' ? recent : favorites.map(f => ({ book: f.book, addedAt: f.addedAt }))

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="page-title">
                        {user?.preferredLanguage === 'hi' ? 'नमस्ते' : 'Welcome back'},{' '}
                        <span style={{ color: 'var(--accent)' }}>{user?.name?.split(' ')[0]}</span>
                    </h1>
                    <p className="font-sans text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your personal reading space</p>
                </div>

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                        {[
                            { label: 'Books in Library', value: stats.totalBooks, icon: Library },
                            { label: 'Completed', value: stats.completedBooks, icon: BookOpen },
                            { label: 'In Progress', value: stats.inProgressBooks, icon: BarChart3 },
                            { label: 'Hours Read', value: stats.totalReadingTimeHours, icon: Clock },
                        ].map(({ label, value, icon: Icon }) => (
                            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                className="card p-4 flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                    style={{ background: 'var(--accent-light)' }}>
                                    <Icon size={16} style={{ color: 'var(--accent)' }} />
                                </div>
                                <div>
                                    <p className="font-display font-bold text-xl" style={{ color: 'var(--text-primary)' }}>{value}</p>
                                    <p className="font-sans text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-1 border-b mb-6" style={{ borderColor: 'var(--border)' }}>
                    {TABS.map(({ key, label, icon: Icon }) => (
                        <button key={key} onClick={() => setTab(key)}
                            className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-sans font-medium transition-all border-b-2"
                            style={{
                                borderColor: tab === key ? 'var(--accent)' : 'transparent',
                                color: tab === key ? 'var(--accent)' : 'var(--text-muted)',
                            }}>
                            <Icon size={14} />
                            {label}
                            <span className="font-mono text-xs px-1.5 py-0.5 rounded-full"
                                style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                                {key === 'library' ? library.length : key === 'recent' ? recent.length : favorites.length}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Content */}
                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {Array(6).fill(0).map((_, i) => <BookCardSkeleton key={i} />)}
                    </div>
                ) : currentItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <BookOpen size={40} style={{ color: 'var(--text-muted)' }} className="opacity-30" />
                        <p className="font-display text-lg" style={{ color: 'var(--text-muted)' }}>
                            {tab === 'library' ? 'Your library is empty' : tab === 'recent' ? 'No books read yet' : 'No favorites yet'}
                        </p>
                        <a href="/books" className="btn-primary text-sm">Browse Books</a>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {currentItems.map((item, i) => {
                            const book = item.book || item
                            const progress = tab === 'library' ? item.progress : tab === 'recent' ? { percentage: item.percentage } : null
                            const fav = library.find(l => l.book?._id === book._id)?.isFavorite || false
                            return (
                                <BookCard key={book._id} book={book} progress={progress}
                                    isFavorite={fav} onFavorite={handleFavorite} delay={i * 0.04} />
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Dashboard