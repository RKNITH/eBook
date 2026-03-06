import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Trash2, Clock, BookOpen, Users, Loader2 } from 'lucide-react'
import { bookAPI, getErrorMessage } from '../services/api'
import Navbar from '../components/common/Navbar'
import toast from 'react-hot-toast'

const Admin = () => {
    const [pending, setPending] = useState([])
    const [loading, setLoading] = useState(true)
    const [actionId, setActionId] = useState(null)

    useEffect(() => {
        bookAPI.getPending()
            .then(res => setPending(res.data.books))
            .catch(err => toast.error(getErrorMessage(err)))
            .finally(() => setLoading(false))
    }, [])

    const approve = async (id) => {
        setActionId(id)
        try {
            await bookAPI.approve(id)
            setPending(prev => prev.filter(b => b._id !== id))
            toast.success('Book approved and published')
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setActionId(null)
        }
    }

    const remove = async (id) => {
        if (!confirm('Delete this book permanently?')) return
        setActionId(id)
        try {
            await bookAPI.delete(id)
            setPending(prev => prev.filter(b => b._id !== id))
            toast.success('Book deleted')
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setActionId(null)
        }
    }

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <div className="mb-8">
                    <h1 className="page-title">Admin Dashboard</h1>
                    <p className="font-sans text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Manage book approvals</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                    {[
                        { label: 'Pending Approval', value: pending.length, icon: Clock, color: '#e0a855' },
                        { label: 'Awaiting Review', value: pending.length, icon: BookOpen, color: 'var(--accent)' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <div key={label} className="card p-4 flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: `${color}22` }}>
                                <Icon size={16} style={{ color }} />
                            </div>
                            <div>
                                <p className="font-display font-bold text-xl" style={{ color: 'var(--text-primary)' }}>{value}</p>
                                <p className="font-sans text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pending books */}
                <div>
                    <h2 className="section-title mb-4">Pending Books</h2>

                    {loading ? (
                        <div className="flex justify-center py-10"><Loader2 size={28} className="animate-spin" style={{ color: 'var(--text-muted)' }} /></div>
                    ) : pending.length === 0 ? (
                        <div className="card p-10 text-center">
                            <CheckCircle size={36} style={{ color: 'var(--accent)' }} className="mx-auto mb-3 opacity-50" />
                            <p className="font-sans font-medium" style={{ color: 'var(--text-muted)' }}>No books pending approval</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {pending.map((book, i) => (
                                <motion.div key={book._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="card p-4 flex items-center gap-4">

                                    {/* Cover */}
                                    <div className="w-12 h-16 rounded-lg overflow-hidden flex-shrink-0"
                                        style={{ background: 'var(--bg-secondary)' }}>
                                        {book.coverImage?.url
                                            ? <img src={book.coverImage.url} alt="" className="w-full h-full object-cover" />
                                            : <div className="w-full h-full flex items-center justify-center">
                                                <BookOpen size={16} style={{ color: 'var(--text-muted)' }} />
                                            </div>
                                        }
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-display font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{book.title}</p>
                                        <p className="font-sans text-xs truncate" style={{ color: 'var(--text-muted)' }}>by {book.author}</p>
                                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                                            <span className="tag text-xs">{book.category}</span>
                                            <span className="tag text-xs">{book.file?.format?.toUpperCase()}</span>
                                            <span className="text-xs font-sans" style={{ color: 'var(--text-muted)' }}>
                                                by {book.uploadedBy?.name} ({book.uploadedBy?.email})
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <button onClick={() => approve(book._id)} disabled={actionId === book._id}
                                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-sans font-medium transition-all"
                                            style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                                            {actionId === book._id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                                            Approve
                                        </button>
                                        <button onClick={() => remove(book._id)} disabled={actionId === book._id}
                                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-sans font-medium transition-all"
                                            style={{ background: '#fff0f0', color: '#e05555' }}>
                                            <Trash2 size={12} />
                                            Delete
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Admin