import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { libraryAPI, interactionAPI, getErrorMessage } from '../services/api'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const ReaderContext = createContext(null)

export const ReaderProvider = ({ children }) => {
    const { user } = useAuth()

    const [currentBook, setCurrentBook] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [annotations, setAnnotations] = useState({ highlights: [], notes: [], bookmarks: [] })
    const [showTOC, setShowTOC] = useState(false)
    const [showAnnotations, setShowAnnotations] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const sessionStartRef = useRef(Date.now())

    const readerSettings = user?.readerSettings || {
        fontSize: 16, fontFamily: 'serif', lineSpacing: 1.5, theme: 'light', readingMode: 'scroll',
    }

    // Load annotations for a book
    const loadAnnotations = useCallback(async (bookId) => {
        try {
            const res = await interactionAPI.getAllAnnotations(bookId)
            setAnnotations({
                highlights: res.data.highlights || [],
                notes: res.data.notes || [],
                bookmarks: res.data.bookmarks || [],
            })
        } catch { }
    }, [])

    // Save progress to backend
    const saveProgress = useCallback(async (bookId, page, total, lastCfi) => {
        if (!user) return
        const sessionDuration = Math.round((Date.now() - sessionStartRef.current) / 1000)
        try {
            await libraryAPI.updateProgress(bookId, {
                currentPage: page,
                totalPages: total,
                lastCfi,
                sessionDuration,
            })
            sessionStartRef.current = Date.now()
        } catch { }
    }, [user])

    // Highlight
    const addHighlight = useCallback(async (bookId, data) => {
        try {
            const res = await interactionAPI.createHighlight(bookId, data)
            setAnnotations(prev => ({ ...prev, highlights: [...prev.highlights, res.data.highlight] }))
            toast.success('Highlight saved')
            return res.data.highlight
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }, [])

    // Note
    const addNote = useCallback(async (bookId, data) => {
        try {
            const res = await interactionAPI.createNote(bookId, data)
            setAnnotations(prev => ({ ...prev, notes: [...prev.notes, res.data.note] }))
            toast.success('Note saved')
            return res.data.note
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }, [])

    // Bookmark
    const addBookmark = useCallback(async (bookId, page, cfi) => {
        const already = annotations.bookmarks.find(b => b.page === page)
        if (already) {
            toast('Page already bookmarked', { icon: '🔖' })
            return
        }
        try {
            const res = await interactionAPI.createBookmark(bookId, { page, cfi })
            setAnnotations(prev => ({ ...prev, bookmarks: [...prev.bookmarks, res.data.bookmark] }))
            toast.success('Bookmark added')
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }, [annotations.bookmarks])

    // Delete annotation
    const removeAnnotation = useCallback(async (annotationId, type) => {
        try {
            await interactionAPI.deleteAnnotation(annotationId)
            setAnnotations(prev => ({
                ...prev,
                [type + 's']: prev[type + 's'].filter(a => a._id !== annotationId),
            }))
            toast.success('Deleted')
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }, [])

    // Update note
    const updateAnnotation = useCallback(async (annotationId, data, type) => {
        try {
            const res = await interactionAPI.updateAnnotation(annotationId, data)
            setAnnotations(prev => ({
                ...prev,
                [type + 's']: prev[type + 's'].map(a => a._id === annotationId ? res.data.annotation : a),
            }))
            toast.success('Updated')
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }, [])

    return (
        <ReaderContext.Provider value={{
            currentBook, setCurrentBook,
            currentPage, setCurrentPage,
            totalPages, setTotalPages,
            annotations,
            readerSettings,
            showTOC, setShowTOC,
            showAnnotations, setShowAnnotations,
            showSearch, setShowSearch,
            searchQuery, setSearchQuery,
            loadAnnotations,
            saveProgress,
            addHighlight, addNote, addBookmark,
            removeAnnotation, updateAnnotation,
        }}>
            {children}
        </ReaderContext.Provider>
    )
}

export const useReader = () => {
    const ctx = useContext(ReaderContext)
    if (!ctx) throw new Error('useReader must be used inside ReaderProvider')
    return ctx
}