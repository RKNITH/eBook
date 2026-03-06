import { useEffect, useRef, useState } from 'react'
import ePub from 'epubjs'
import { renderMath } from '../../utils/mathRenderer'
import { Spinner } from '../common/Spinner'

const EPUBViewer = ({ url, currentPage, onPageChange, onTotalPages, onCfiChange, readerSettings }) => {
    const viewerRef = useRef(null)
    const bookRef = useRef(null)
    const renditionRef = useRef(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const { fontSize = 16, fontFamily = 'serif', lineSpacing = 1.5, theme = 'light' } = readerSettings || {}

    const THEMES = {
        light: { body: { background: '#fefcf8', color: '#1a130d', fontFamily, fontSize: `${fontSize}px`, lineHeight: lineSpacing } },
        dark: { body: { background: '#0f0d0a', color: '#f7f4f0', fontFamily, fontSize: `${fontSize}px`, lineHeight: lineSpacing } },
        sepia: { body: { background: '#f4ede0', color: '#2c1f0e', fontFamily, fontSize: `${fontSize}px`, lineHeight: lineSpacing } },
    }

    useEffect(() => {
        if (!url || !viewerRef.current) return
        setLoading(true)
        setError(null)

        const book = ePub(url)
        bookRef.current = book

        const rendition = book.renderTo(viewerRef.current, {
            width: '100%', height: '100%', spread: 'none', flow: 'paginated',
        })
        renditionRef.current = rendition

        rendition.themes.register('current', THEMES[theme] || THEMES.light)
        rendition.themes.select('current')

        rendition.display().then(() => {
            setLoading(false)
            renderMath(viewerRef.current)
        }).catch(err => {
            setError('Failed to load EPUB.')
            setLoading(false)
        })

        // Track page changes
        rendition.on('relocated', (location) => {
            const page = location.start?.displayed?.page || 1
            const total = location.start?.displayed?.total || 0
            onPageChange(page)
            onTotalPages(total)
            if (onCfiChange) onCfiChange(location.start?.cfi)
        })

        book.ready.then(() => {
            book.locations.generate(1024).then(() => {
                onTotalPages(book.locations.length())
            })
        })

        return () => {
            rendition.destroy()
            book.destroy()
        }
    }, [url])

    // Update theme/font
    useEffect(() => {
        if (!renditionRef.current) return
        renditionRef.current.themes.register('current', THEMES[theme] || THEMES.light)
        renditionRef.current.themes.select('current')
        renditionRef.current.themes.fontSize(`${fontSize}px`)
    }, [fontSize, fontFamily, lineSpacing, theme])

    // Navigation
    const goNext = () => renditionRef.current?.next()
    const goPrev = () => renditionRef.current?.prev()

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'ArrowRight') goNext()
            if (e.key === 'ArrowLeft') goPrev()
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [])

    return (
        <div className="relative w-full h-full flex flex-col" style={{ minHeight: '70vh' }}>
            {loading && (
                <div className="absolute inset-0 flex items-center justify-center z-10" style={{ background: 'var(--bg-primary)' }}>
                    <Spinner size={36} />
                </div>
            )}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <p className="font-sans text-sm" style={{ color: '#e05555' }}>{error}</p>
                </div>
            )}

            <div ref={viewerRef} id="epub-viewer" className="flex-1" style={{ minHeight: '70vh' }} />

            {/* EPUB Nav arrows */}
            <div className="flex items-center justify-between px-6 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <button onClick={goPrev} className="btn-ghost text-xs px-4 py-2">← Previous</button>
                <button onClick={goNext} className="btn-ghost text-xs px-4 py-2">Next →</button>
            </div>
        </div>
    )
}

export default EPUBViewer