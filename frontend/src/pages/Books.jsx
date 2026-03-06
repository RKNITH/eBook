import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { bookAPI } from '../services/api'
import BookCard from '../components/library/BookCard'
import { BookCardSkeleton } from '../components/common/Spinner'
import Navbar from '../components/common/Navbar'
import { libraryAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const CATEGORIES = ['', 'Mathematics', 'Physics', 'Chemistry', 'Programming', 'Literature', 'History', 'Philosophy', 'Competitive Exams', 'Biology', 'Economics', 'Other']
const LANGUAGES = [{ value: '', label: 'All' }, { value: 'en', label: 'English' }, { value: 'hi', label: 'Hindi' }, { value: 'both', label: 'Bilingual' }]
const SORTS = [{ value: 'createdAt', label: 'Newest' }, { value: 'stats.totalReads', label: 'Most Read' }, { value: 'title', label: 'Title A–Z' }]

const Books = () => {
    const { user } = useAuth()
    const [searchParams, setSearchParams] = useSearchParams()

    const [books, setBooks] = useState([])
    const [loading, setLoading] = useState(true)
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [libraryIds, setLibraryIds] = useState(new Set())

    const [search, setSearch] = useState(searchParams.get('search') || '')
    const [category, setCategory] = useState(searchParams.get('category') || '')
    const [language, setLanguage] = useState('')
    const [sortBy, setSortBy] = useState('createdAt')
    const [page, setPage] = useState(1)
    const [showFilters, setShowFilters] = useState(false)

    const fetchBooks = useCallback(async () => {
        setLoading(true)
        try {
            const params = { page, limit: 12, sortBy, order: 'desc' }
            if (search.trim()) params.search = search.trim()
            if (category) params.category = category
            if (language) params.language = language

            const res = await bookAPI.getAll(params)
            setBooks(res.data.books)
            setTotal(res.data.total)
            setTotalPages(res.data.totalPages)
        } catch {
            toast.error('Failed to load books')
        } finally {
            setLoading(false)
        }
    }, [page, search, category, language, sortBy])

    useEffect(() => { fetchBooks() }, [fetchBooks])

    // Load user library ids
    useEffect(() => {
        if (!user) return
        libraryAPI.getLibrary()
            .then(res => {
                const ids = new Set(res.data.library.map(item => item.book._id))
                setLibraryIds(ids)
            }).catch(() => { })
    }, [user])

    const handleSearch = (e) => {
        e.preventDefault()
        setPage(1)
        fetchBooks()
    }

    const toggleLibrary = async (bookId) => {
        if (!user) { toast.error('Please sign in to save books'); return }
        try {
            if (libraryIds.has(bookId)) {
                await libraryAPI.removeBook(bookId)
                setLibraryIds(prev => { const s = new Set(prev); s.delete(bookId); return s })
                toast.success('Removed from library')
            } else {
                await libraryAPI.addBook(bookId)
                setLibraryIds(prev => new Set([...prev, bookId]))
                toast.success('Added to library')
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error')
        }
    }

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="page-title mb-1">Browse Books</h1>
                    <p className="font-sans text-sm" style={{ color: 'var(--text-muted)' }}>
                        {total > 0 ? `${total} books available` : 'Explore our library'}
                    </p>
                </div>

                {/* Search + Filter bar */}
                <div className="flex gap-3 mb-6 flex-wrap">
                    <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-0">
                        <div className="flex-1 relative min-w-0">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search title, author, description…" className="input-field pl-9" />
                        </div>
                        <button type="submit" className="btn-primary">Search</button>
                    </form>

                    <button onClick={() => setShowFilters(f => !f)} className="btn-ghost gap-2">
                        <Filter size={14} />
                        Filters
                        {(category || language) && <span className="w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />}
                    </button>
                </div>

                {/* Filters */}
                {showFilters && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                        className="card p-4 mb-6 grid sm:grid-cols-3 gap-4">

                        <div>
                            <label className="label">Category</label>
                            <select value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}
                                className="input-field">
                                {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="label">Language</label>
                            <div className="flex gap-1.5 flex-wrap">
                                {LANGUAGES.map(({ value, label }) => (
                                    <button key={value} onClick={() => { setLanguage(value); setPage(1) }}
                                        className="px-3 py-1.5 rounded-lg text-xs font-sans border transition-all"
                                        style={{
                                            borderColor: language === value ? 'var(--accent)' : 'var(--border)',
                                            background: language === value ? 'var(--accent-light)' : 'transparent',
                                            color: language === value ? 'var(--accent)' : 'var(--text-secondary)',
                                        }}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="label">Sort By</label>
                            <div className="flex gap-1.5 flex-wrap">
                                {SORTS.map(({ value, label }) => (
                                    <button key={value} onClick={() => setSortBy(value)}
                                        className="px-3 py-1.5 rounded-lg text-xs font-sans border transition-all"
                                        style={{
                                            borderColor: sortBy === value ? 'var(--accent)' : 'var(--border)',
                                            background: sortBy === value ? 'var(--accent-light)' : 'transparent',
                                            color: sortBy === value ? 'var(--accent)' : 'var(--text-secondary)',
                                        }}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Active filter chips */}
                {(category || language || search) && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {search && (
                            <span className="tag flex items-center gap-1.5">
                                "{search}" <button onClick={() => setSearch('')}><X size={10} /></button>
                            </span>
                        )}
                        {category && (
                            <span className="tag flex items-center gap-1.5">
                                {category} <button onClick={() => setCategory('')}><X size={10} /></button>
                            </span>
                        )}
                        {language && (
                            <span className="tag flex items-center gap-1.5">
                                {LANGUAGES.find(l => l.value === language)?.label}
                                <button onClick={() => setLanguage('')}><X size={10} /></button>
                            </span>
                        )}
                    </div>
                )}

                {/* Book grid */}
                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {Array(12).fill(0).map((_, i) => <BookCardSkeleton key={i} />)}
                    </div>
                ) : books.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Search size={40} style={{ color: 'var(--text-muted)' }} className="opacity-30" />
                        <p className="font-display text-lg" style={{ color: 'var(--text-muted)' }}>No books found</p>
                        <p className="font-sans text-sm" style={{ color: 'var(--text-muted)' }}>Try different search terms or filters</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {books.map((book, i) => (
                            <BookCard key={book._id} book={book} delay={i * 0.03}
                                onFavorite={() => toggleLibrary(book._id)}
                                isFavorite={libraryIds.has(book._id)} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-10">
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost">
                            <ChevronLeft size={16} />
                        </button>
                        <div className="flex gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                const pg = i + Math.max(1, page - 2)
                                if (pg > totalPages) return null
                                return (
                                    <button key={pg} onClick={() => setPage(pg)}
                                        className="w-9 h-9 rounded-lg text-sm font-sans font-medium transition-all"
                                        style={{
                                            background: pg === page ? 'var(--accent)' : 'var(--bg-secondary)',
                                            color: pg === page ? '#fff' : 'var(--text-secondary)',
                                        }}>
                                        {pg}
                                    </button>
                                )
                            })}
                        </div>
                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Books