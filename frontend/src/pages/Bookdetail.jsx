import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Plus, Check, Heart, ArrowLeft, Tag, Globe, FileText, Calendar, Hash, Sigma } from 'lucide-react'
import { bookAPI, libraryAPI, getErrorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from '../components/common/Spinner'
import Navbar from '../components/common/Navbar'
import toast from 'react-hot-toast'

const BookDetail = () => {
    const { id } = useParams()
    const { user } = useAuth()
    const navigate = useNavigate()

    const [book, setBook] = useState(null)
    const [loading, setLoading] = useState(true)
    const [inLibrary, setInLibrary] = useState(false)
    const [libraryLoading, setLibraryLoading] = useState(false)
    const [progress, setProgress] = useState(null)

    useEffect(() => {
        bookAPI.getById(id)
            .then(res => setBook(res.data.book))
            .catch(() => toast.error('Book not found'))
            .finally(() => setLoading(false))
    }, [id])

    useEffect(() => {
        if (!user || !id) return
        libraryAPI.getLibrary()
            .then(res => {
                const item = res.data.library.find(i => i.book._id === id)
                setInLibrary(!!item)
            }).catch(() => { })

        libraryAPI.getProgress(id)
            .then(res => setProgress(res.data.progress))
            .catch(() => { })
    }, [user, id])

    const toggleLibrary = async () => {
        if (!user) { toast.error('Please sign in to manage your library'); return }
        setLibraryLoading(true)
        try {
            if (inLibrary) {
                await libraryAPI.removeBook(id)
                setInLibrary(false)
                toast.success('Removed from library')
            } else {
                await libraryAPI.addBook(id)
                setInLibrary(true)
                toast.success('Added to library')
            }
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLibraryLoading(false)
        }
    }

    if (loading) return <div style={{ background: 'var(--bg-primary)' }}><Navbar /><PageLoader /></div>
    if (!book) return null

    const pct = progress?.percentage || 0

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                {/* Back */}
                <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm font-sans mb-6"
                    style={{ color: 'var(--text-muted)' }}>
                    <ArrowLeft size={14} /> Back
                </button>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="grid md:grid-cols-[280px_1fr] gap-8">

                    {/* Cover */}
                    <div className="flex flex-col gap-4">
                        <div className="rounded-2xl overflow-hidden shadow-lg aspect-[3/4]"
                            style={{ background: 'var(--bg-secondary)' }}>
                            {book.coverImage?.url ? (
                                <img src={book.coverImage.url} alt={book.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6"
                                    style={{ background: 'var(--accent-light)' }}>
                                    <BookOpen size={48} style={{ color: 'var(--accent)' }} className="opacity-50" />
                                    <p className="font-display text-base text-center font-semibold" style={{ color: 'var(--accent)' }}>{book.title}</p>
                                </div>
                            )}
                        </div>

                        {/* Progress */}
                        {pct > 0 && (
                            <div className="card p-3">
                                <div className="flex justify-between text-xs font-sans mb-1.5" style={{ color: 'var(--text-muted)' }}>
                                    <span>Reading progress</span>
                                    <span className="font-medium" style={{ color: 'var(--accent)' }}>{pct}%</span>
                                </div>
                                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                                </div>
                                <p className="text-xs font-sans mt-1.5" style={{ color: 'var(--text-muted)' }}>
                                    Page {progress.currentPage} of {progress.totalPages}
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                            <Link to={`/reader/${book._id}`} className="btn-primary justify-center py-3">
                                <BookOpen size={16} />
                                {pct > 0 ? 'Continue Reading' : 'Start Reading'}
                            </Link>
                            <button onClick={toggleLibrary} disabled={libraryLoading}
                                className={inLibrary ? 'btn-ghost justify-center py-3 gap-2' : 'btn-ghost justify-center py-3 gap-2'}>
                                {inLibrary ? <><Check size={16} style={{ color: 'var(--accent)' }} /> In Library</> : <><Plus size={16} /> Add to Library</>}
                            </button>
                        </div>
                    </div>

                    {/* Details */}
                    <div>
                        <div className="mb-2">
                            <span className="tag">{book.category}</span>
                            {book.hasLatex && <span className="tag ml-2">LaTeX</span>}
                        </div>
                        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2 leading-tight"
                            style={{ color: 'var(--text-primary)' }}>
                            {book.title}
                        </h1>
                        <p className="font-sans text-base mb-1" style={{ color: 'var(--text-secondary)' }}>by {book.author}</p>
                        <p className="font-sans text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
                            Uploaded by {book.uploadedBy?.name || 'Unknown'}
                        </p>

                        {/* Meta grid */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            {[
                                { icon: Globe, label: 'Language', value: book.language === 'hi' ? 'Hindi' : book.language === 'both' ? 'Bilingual' : 'English' },
                                { icon: FileText, label: 'Format', value: book.file?.format?.toUpperCase() },
                                { icon: BookOpen, label: 'Pages', value: book.totalPages > 0 ? book.totalPages : '—' },
                                { icon: Calendar, label: 'Published', value: book.publishedYear || '—' },
                                { icon: Hash, label: 'ISBN', value: book.isbn || '—' },
                                { icon: Tag, label: 'Reads', value: book.stats?.totalReads || 0 },
                            ].map(({ icon: Icon, label, value }) => (
                                <div key={label} className="card px-3 py-2 flex items-center gap-2">
                                    <Icon size={13} style={{ color: 'var(--text-muted)' }} />
                                    <div>
                                        <p className="text-xs font-sans" style={{ color: 'var(--text-muted)' }}>{label}</p>
                                        <p className="text-sm font-sans font-medium" style={{ color: 'var(--text-primary)' }}>{value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Description */}
                        {book.description && (
                            <div className="mb-6">
                                <h3 className="font-sans font-semibold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>About this book</h3>
                                <p className="font-body text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                    {book.description}
                                </p>
                            </div>
                        )}

                        {/* Tags */}
                        {book.tags?.length > 0 && (
                            <div>
                                <h3 className="font-sans font-semibold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>Tags</h3>
                                <div className="flex flex-wrap gap-1.5">
                                    {book.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
                                </div>
                            </div>
                        )}

                        {/* Table of Contents */}
                        {book.tableOfContents?.length > 0 && (
                            <div className="mt-6">
                                <h3 className="font-sans font-semibold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>Table of Contents</h3>
                                <div className="card overflow-hidden">
                                    {book.tableOfContents.map((item, i) => (
                                        <Link key={i} to={`/reader/${book._id}?page=${item.page}`}
                                            className="flex items-center justify-between px-4 py-2.5 border-b last:border-0 transition-colors"
                                            style={{ borderColor: 'var(--border)' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                            <span className="font-sans text-sm" style={{ color: 'var(--text-primary)', paddingLeft: `${(item.level - 1) * 12}px` }}>
                                                {item.title}
                                            </span>
                                            <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{item.page}</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

export default BookDetail