import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Search, Library, Star, ArrowRight, Sigma, Globe } from 'lucide-react'
import { bookAPI, getErrorMessage } from '../services/api'
import BookCard from '../components/library/BookCard'
import { BookCardSkeleton } from '../components/common/Spinner'
import Navbar from '../components/common/Navbar'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = ['Mathematics', 'Physics', 'Chemistry', 'Programming', 'Literature', 'History', 'Philosophy', 'Competitive Exams']

const Home = () => {
    const { user } = useAuth()
    const [popular, setPopular] = useState([])
    const [loadingPopular, setLoadingPopular] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        bookAPI.getPopular(8)
            .then(res => setPopular(res.data.books))
            .catch(() => { })
            .finally(() => setLoadingPopular(false))
    }, [])

    const features = [
        { icon: BookOpen, title: 'PDF & EPUB Reader', desc: 'Smooth rendering for both formats with page-flip and scroll modes.' },
        { icon: Sigma, title: 'LaTeX Support', desc: 'Full MathJax rendering for equations, theorems, and scientific notation.' },
        { icon: Globe, title: 'Hindi & English', desc: 'Devanagari fonts, bilingual content, and language switching.' },
        { icon: Star, title: 'Highlights & Notes', desc: 'Annotate any text, bookmark pages, sync across sessions.' },
    ]

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-20" style={{ background: 'var(--accent)' }} />
                    <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-3xl opacity-10" style={{ background: '#c4ae8e' }} />
                </div>

                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 relative">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <span className="tag mb-4 inline-flex">Academic · LaTeX · Bilingual</span>
                        <h1 className="font-display text-5xl sm:text-6xl font-bold leading-tight mb-5"
                            style={{ color: 'var(--text-primary)' }}>
                            Your digital<br />
                            <span style={{ color: 'var(--accent)' }}>reading sanctuary</span>
                        </h1>
                        <p className="font-body text-lg max-w-xl mb-8" style={{ color: 'var(--text-secondary)' }}>
                            Read academic books, render LaTeX equations, annotate text, and track your progress — in Hindi or English.
                        </p>

                        {/* Search bar */}
                        <form onSubmit={e => { e.preventDefault(); if (search.trim()) window.location.href = `/books?search=${encodeURIComponent(search)}` }}
                            className="flex gap-2 max-w-lg">
                            <div className="flex-1 relative">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                <input value={search} onChange={e => setSearch(e.target.value)}
                                    placeholder="Search books, authors, topics…"
                                    className="input-field pl-9" />
                            </div>
                            <button type="submit" className="btn-primary px-5">Search</button>
                        </form>

                        <div className="flex items-center gap-4 mt-6">
                            <Link to="/books" className="btn-primary">Browse Library</Link>
                            {!user && <Link to="/register" className="btn-ghost">Create free account</Link>}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {features.map(({ icon: Icon, title, desc }, i) => (
                        <motion.div key={title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i, duration: 0.4 }}
                            className="card p-5">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                                style={{ background: 'var(--accent-light)' }}>
                                <Icon size={16} style={{ color: 'var(--accent)' }} />
                            </div>
                            <h3 className="font-sans font-semibold text-sm mb-1.5" style={{ color: 'var(--text-primary)' }}>{title}</h3>
                            <p className="font-sans text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Categories */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
                <h2 className="section-title mb-5">Browse by Category</h2>
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat, i) => (
                        <motion.div key={cat} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}>
                            <Link to={`/books?category=${encodeURIComponent(cat)}`}
                                className="px-4 py-2 rounded-xl border text-sm font-sans font-medium transition-all"
                                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.background = 'var(--accent-light)'
                                    e.currentTarget.style.borderColor = 'var(--accent)'
                                    e.currentTarget.style.color = 'var(--accent)'
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.background = 'transparent'
                                    e.currentTarget.style.borderColor = 'var(--border)'
                                    e.currentTarget.style.color = 'var(--text-secondary)'
                                }}>
                                {cat}
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Popular Books */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="section-title">Popular Books</h2>
                    <Link to="/books" className="flex items-center gap-1 text-sm font-sans" style={{ color: 'var(--accent)' }}>
                        View all <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {loadingPopular
                        ? Array(8).fill(0).map((_, i) => <BookCardSkeleton key={i} />)
                        : popular.map((book, i) => (
                            <BookCard key={book._id} book={book} delay={i * 0.04} />
                        ))
                    }
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t py-8 mt-10" style={{ borderColor: 'var(--border)' }}>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                            <BookOpen size={12} className="text-white" />
                        </div>
                        <span className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Pustakālaya</span>
                    </div>
                    <p className="font-sans text-xs" style={{ color: 'var(--text-muted)' }}>
                        Academic eBook Reader · PDF · EPUB · LaTeX · Hindi & English
                    </p>
                </div>
            </footer>
        </div>
    )
}

export default Home