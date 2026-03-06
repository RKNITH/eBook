import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload as UploadIcon, File, Image, X, Loader2, CheckCircle } from 'lucide-react'
import { bookAPI, getErrorMessage } from '../services/api'
import Navbar from '../components/common/Navbar'
import toast from 'react-hot-toast'

const CATEGORIES = ['Mathematics', 'Physics', 'Chemistry', 'Literature', 'Philosophy', 'Programming', 'History', 'Competitive Exams', 'Biology', 'Economics', 'Other']

const Upload = () => {
    const navigate = useNavigate()
    const bookFileRef = useRef(null)
    const coverRef = useRef(null)

    const [form, setForm] = useState({
        title: '', author: '', description: '', language: 'en',
        category: '', tags: '', hasLatex: false, isbn: '',
        publishedYear: '', totalPages: '',
    })
    const [bookFile, setBookFile] = useState(null)
    const [coverFile, setCoverFile] = useState(null)
    const [coverPreview, setCoverPreview] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

    const handle = (e) => {
        const { name, value, type, checked } = e.target
        setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    }

    const handleCover = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setCoverFile(file)
        setCoverPreview(URL.createObjectURL(file))
    }

    const handleBookFile = (e) => {
        const file = e.target.files[0]
        if (file) setBookFile(file)
    }

    const submit = async (e) => {
        e.preventDefault()
        if (!form.title || !form.author || !form.category) return toast.error('Title, author, and category are required')
        if (!bookFile) return toast.error('Please select a book file')

        setLoading(true)
        try {
            const fd = new FormData()
            Object.entries(form).forEach(([k, v]) => fd.append(k, v))
            fd.append('bookFile', bookFile)
            if (coverFile) fd.append('coverImage', coverFile)

            const res = await bookAPI.create(fd)
            setSuccess(true)
            toast.success(res.data.message)
            setTimeout(() => navigate('/dashboard'), 2000)
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    if (success) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="text-center">
                <CheckCircle size={56} style={{ color: 'var(--accent)' }} className="mx-auto mb-4" />
                <h2 className="font-display text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Book Uploaded!</h2>
                <p className="font-sans text-sm" style={{ color: 'var(--text-muted)' }}>Redirecting to dashboard…</p>
            </motion.div>
        </div>
    )

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Navbar />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="page-title mb-2">Upload a Book</h1>
                <p className="font-sans text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
                    Supported formats: PDF, EPUB, TXT, HTML, Markdown. Max file size: 50MB.
                </p>

                <form onSubmit={submit} className="space-y-6">
                    {/* File uploads */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        {/* Book file */}
                        <div>
                            <label className="label">Book File *</label>
                            <div onClick={() => bookFileRef.current?.click()}
                                className="card p-6 flex flex-col items-center gap-2 cursor-pointer transition-all"
                                style={{ borderStyle: bookFile ? 'solid' : 'dashed' }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = bookFile ? 'var(--accent)' : 'var(--border)'}>
                                <File size={28} style={{ color: bookFile ? 'var(--accent)' : 'var(--text-muted)' }} />
                                {bookFile ? (
                                    <div className="text-center">
                                        <p className="font-sans font-medium text-sm truncate max-w-full" style={{ color: 'var(--text-primary)' }}>{bookFile.name}</p>
                                        <p className="font-sans text-xs" style={{ color: 'var(--text-muted)' }}>
                                            {(bookFile.size / 1024 / 1024).toFixed(1)} MB
                                        </p>
                                    </div>
                                ) : (
                                    <p className="font-sans text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                                        Click to select PDF, EPUB, TXT…
                                    </p>
                                )}
                                <input ref={bookFileRef} type="file" className="hidden" onChange={handleBookFile}
                                    accept=".pdf,.epub,.txt,.html,.md,application/pdf,application/epub+zip,text/plain,text/html,text/markdown" />
                            </div>
                        </div>

                        {/* Cover */}
                        <div>
                            <label className="label">Cover Image</label>
                            <div onClick={() => coverRef.current?.click()}
                                className="card overflow-hidden cursor-pointer transition-all relative"
                                style={{ aspectRatio: '3/4', borderStyle: 'dashed' }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                                {coverPreview ? (
                                    <>
                                        <img src={coverPreview} alt="" className="w-full h-full object-cover" />
                                        <button type="button" onClick={e => { e.stopPropagation(); setCoverFile(null); setCoverPreview('') }}
                                            className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center"
                                            style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}>
                                            <X size={12} />
                                        </button>
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                                        <Image size={28} style={{ color: 'var(--text-muted)' }} />
                                        <p className="font-sans text-xs" style={{ color: 'var(--text-muted)' }}>Optional cover</p>
                                    </div>
                                )}
                                <input ref={coverRef} type="file" className="hidden" accept="image/*" onChange={handleCover} />
                            </div>
                        </div>
                    </div>

                    {/* Book info */}
                    <div className="card p-5 space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Title *</label>
                                <input name="title" value={form.title} onChange={handle} className="input-field" placeholder="Book title" />
                            </div>
                            <div>
                                <label className="label">Author *</label>
                                <input name="author" value={form.author} onChange={handle} className="input-field" placeholder="Author name" />
                            </div>
                        </div>

                        <div>
                            <label className="label">Description</label>
                            <textarea name="description" value={form.description} onChange={handle}
                                className="input-field resize-none" rows={3} placeholder="Brief description of the book…" />
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <label className="label">Category *</label>
                                <select name="category" value={form.category} onChange={handle} className="input-field">
                                    <option value="">Select category</option>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Language</label>
                                <select name="language" value={form.language} onChange={handle} className="input-field">
                                    <option value="en">English</option>
                                    <option value="hi">Hindi</option>
                                    <option value="both">Bilingual</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Published Year</label>
                                <input name="publishedYear" type="number" value={form.publishedYear} onChange={handle}
                                    className="input-field" placeholder="e.g. 2023" min="1000" max={new Date().getFullYear()} />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <label className="label">Total Pages</label>
                                <input name="totalPages" type="number" value={form.totalPages} onChange={handle}
                                    className="input-field" placeholder="e.g. 350" min="1" />
                            </div>
                            <div>
                                <label className="label">ISBN</label>
                                <input name="isbn" value={form.isbn} onChange={handle} className="input-field" placeholder="Optional" />
                            </div>
                            <div>
                                <label className="label">Tags</label>
                                <input name="tags" value={form.tags} onChange={handle} className="input-field" placeholder="tag1, tag2, tag3" />
                            </div>
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="hasLatex" checked={form.hasLatex} onChange={handle}
                                className="w-4 h-4 accent-green-600" />
                            <span className="font-sans text-sm" style={{ color: 'var(--text-secondary)' }}>
                                Contains LaTeX / mathematical equations
                            </span>
                        </label>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary py-3 px-8">
                        {loading ? <><Loader2 size={15} className="animate-spin" /> Uploading…</> : <><UploadIcon size={15} /> Upload Book</>}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Upload