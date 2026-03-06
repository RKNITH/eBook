import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Settings } from 'lucide-react'
import { bookAPI, getErrorMessage } from '../services/api'
import { useReader } from '../context/ReaderContext'
import { useAuth } from '../context/AuthContext'
import PDFViewer from '../components/reader/PDFViewer'
import EPUBViewer from '../components/reader/EPUBViewer'
import ReaderControls from '../components/reader/ReaderControls'
import ReaderSettings from '../components/reader/ReaderSettings'
import AnnotationsPanel from '../components/reader/AnnotationsPanel'
import { PageLoader } from '../components/common/Spinner'
import { libraryAPI } from '../services/api'
import toast from 'react-hot-toast'

const Reader = () => {
    const { id } = useParams()
    const [searchParams] = useSearchParams()
    const { user } = useAuth()

    const {
        currentPage, setCurrentPage,
        totalPages, setTotalPages,
        readerSettings,
        showAnnotations, setShowAnnotations,
        showTOC, setShowTOC,
        loadAnnotations,
        saveProgress,
        addBookmark,
    } = useReader()

    const [book, setBook] = useState(null)
    const [loading, setLoading] = useState(true)
    const [showSettings, setShowSettings] = useState(false)
    const [lastCfi, setLastCfi] = useState('')
    const saveTimer = useRef(null)

    // Initial page from URL
    const initPage = parseInt(searchParams.get('page') || '1')

    useEffect(() => {
        bookAPI.getById(id)
            .then(res => {
                const b = res.data.book
                setBook(b)
                setLoading(false)
                if (b.totalPages) setTotalPages(b.totalPages)
            })
            .catch(() => {
                toast.error('Book not found')
                setLoading(false)
            })
    }, [id])

    // Load progress
    useEffect(() => {
        if (!user || !id) return
        libraryAPI.getProgress(id).then(res => {
            if (res.data.progress) {
                const p = res.data.progress
                setCurrentPage(p.currentPage || initPage)
                setTotalPages(p.totalPages || 0)
                if (p.lastCfi) setLastCfi(p.lastCfi)
            } else {
                setCurrentPage(initPage)
            }
        }).catch(() => setCurrentPage(initPage))
    }, [user, id])

    // Load annotations
    useEffect(() => {
        if (user && id) loadAnnotations(id)
    }, [user, id])

    // Auto-save progress with debounce
    useEffect(() => {
        if (!user || !id || !book) return
        clearTimeout(saveTimer.current)
        saveTimer.current = setTimeout(() => {
            saveProgress(id, currentPage, totalPages, lastCfi)
        }, 2000)
        return () => clearTimeout(saveTimer.current)
    }, [currentPage, lastCfi])

    // Apply theme class to body
    useEffect(() => {
        const theme = readerSettings?.theme || 'light'
        document.body.classList.remove('dark', 'sepia-mode')
        if (theme === 'dark') document.body.classList.add('dark')
        if (theme === 'sepia') document.body.classList.add('sepia-mode')
        return () => document.body.classList.remove('dark', 'sepia-mode')
    }, [readerSettings?.theme])

    const handleBookmark = useCallback(() => {
        if (!user) { toast.error('Please sign in to bookmark'); return }
        addBookmark(id, currentPage, lastCfi)
    }, [user, id, currentPage, lastCfi, addBookmark])

    const jumpToPage = useCallback((page) => {
        setCurrentPage(page)
        setShowAnnotations(false)
    }, [])

    if (loading) return (
        <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
            <PageLoader />
        </div>
    )

    if (!book) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
            <p className="font-sans" style={{ color: 'var(--text-muted)' }}>Book not found</p>
        </div>
    )

    const isEpub = book.file?.format === 'epub'

    return (
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>

            {/* Controls */}
            <ReaderControls book={book} onBookmark={handleBookmark} />

            {/* Settings toggle */}
            <button onClick={() => setShowSettings(s => !s)}
                className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full shadow-lg flex items-center justify-center transition-all"
                style={{ background: 'var(--accent)', color: '#fff' }}
                title="Reader settings">
                <Settings size={18} />
            </button>

            {/* Main reader area */}
            <div className="flex-1 max-w-4xl mx-auto w-full"
                style={{
                    fontSize: `${readerSettings?.fontSize || 16}px`,
                    fontFamily: readerSettings?.fontFamily === 'sans-serif' ? 'DM Sans, sans-serif'
                        : readerSettings?.fontFamily === 'monospace' ? 'JetBrains Mono, monospace'
                            : readerSettings?.fontFamily === 'dyslexic' ? 'OpenDyslexic, sans-serif'
                                : '"Source Serif 4", Georgia, serif',
                    lineHeight: readerSettings?.lineSpacing || 1.5,
                }}>

                {isEpub ? (
                    <EPUBViewer
                        url={book.file.url}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                        onTotalPages={setTotalPages}
                        onCfiChange={setLastCfi}
                        readerSettings={readerSettings}
                    />
                ) : (
                    <PDFViewer
                        url={book.file.url}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                        onTotalPages={setTotalPages}
                        readerSettings={readerSettings}
                    />
                )}
            </div>

            {/* Panels */}
            <AnimatePresence>
                {showAnnotations && (
                    <AnnotationsPanel bookId={id} onJumpToPage={jumpToPage} onClose={() => setShowAnnotations(false)} />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showSettings && (
                    <ReaderSettings onClose={() => setShowSettings(false)} />
                )}
            </AnimatePresence>

            {/* Backdrop for panels */}
            {(showAnnotations || showSettings) && (
                <div className="fixed inset-0 z-40 bg-black/20"
                    onClick={() => { setShowAnnotations(false); setShowSettings(false) }} />
            )}
        </div>
    )
}

export default Reader