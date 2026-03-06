import { useEffect, useRef, useState, useCallback } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url'
import { renderMath } from '../../utils/mathRenderer'
import { Spinner } from '../common/Spinner'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

const PDFViewer = ({ url, currentPage, onPageChange, onTotalPages, readerSettings }) => {
    const canvasRef = useRef(null)
    const containerRef = useRef(null)
    const pdfRef = useRef(null)
    const renderTaskRef = useRef(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [scale, setScale] = useState(1.2)

    // Load PDF
    useEffect(() => {
        if (!url) return
        setLoading(true)
        setError(null)

        pdfjsLib
            .getDocument({
                url,
                cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
                cMapPacked: true,
            })
            .promise
            .then((pdf) => {
                pdfRef.current = pdf
                onTotalPages(pdf.numPages)
                setLoading(false)
            })
            .catch((err) => {
                console.error('PDF load error:', err)
                setError('Failed to load PDF. Please try again.')
                setLoading(false)
            })

        return () => {
            if (renderTaskRef.current) {
                renderTaskRef.current.cancel()
            }
        }
    }, [url])

    // Render page
    const renderPage = useCallback(
        async (pageNum) => {
            if (!pdfRef.current || !canvasRef.current) return

            if (renderTaskRef.current) {
                renderTaskRef.current.cancel()
                renderTaskRef.current = null
            }

            try {
                const page = await pdfRef.current.getPage(pageNum)
                const canvas = canvasRef.current
                const context = canvas.getContext('2d')

                const containerWidth = containerRef.current?.clientWidth || 700
                const viewport = page.getViewport({ scale: 1 })
                const autoScale = (containerWidth - 48) / viewport.width
                const finalScale = autoScale * scale

                const scaledViewport = page.getViewport({ scale: finalScale })
                canvas.width = scaledViewport.width
                canvas.height = scaledViewport.height

                const renderTask = page.render({
                    canvasContext: context,
                    viewport: scaledViewport,
                })
                renderTaskRef.current = renderTask

                await renderTask.promise

                if (readerSettings?.theme === 'sepia') {
                    context.fillStyle = 'rgba(180, 120, 60, 0.08)'
                    context.fillRect(0, 0, canvas.width, canvas.height)
                }

                renderMath(containerRef.current)
            } catch (e) {
                if (e?.name !== 'RenderingCancelledException') {
                    console.error('Page render error:', e)
                }
            }
        },
        [scale, readerSettings?.theme]
    )

    useEffect(() => {
        if (!loading && pdfRef.current) {
            renderPage(currentPage)
        }
    }, [currentPage, loading, renderPage])

    const handleKeyDown = useCallback(
        (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                onPageChange((p) => Math.min(p + 1, pdfRef.current?.numPages || p))
            }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                onPageChange((p) => Math.max(p - 1, 1))
            }
        },
        [onPageChange]
    )

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [handleKeyDown])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Spinner size={36} />
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-96">
                <p className="font-sans text-sm" style={{ color: '#e05555' }}>
                    {error}
                </p>
            </div>
        )
    }

    return (
        <div ref={containerRef} className="flex flex-col items-center py-6 px-4" tabIndex={0}>

            {/* Zoom controls */}
            <div className="flex items-center gap-2 mb-4">
                <button
                    onClick={() => setScale((s) => Math.max(0.6, parseFloat((s - 0.2).toFixed(1))))}
                    className="px-3 py-1 rounded-lg text-xs font-mono transition-all"
                    style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-secondary)',
                    }}
                >
                    −
                </button>

                <span className="text-xs font-mono w-12 text-center" style={{ color: 'var(--text-muted)' }}>
                    {Math.round(scale * 100)}%
                </span>

                <button
                    onClick={() => setScale((s) => Math.min(3, parseFloat((s + 0.2).toFixed(1))))}
                    className="px-3 py-1 rounded-lg text-xs font-mono transition-all"
                    style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-secondary)',
                    }}
                >
                    +
                </button>

                <span className="text-xs font-sans ml-2" style={{ color: 'var(--text-muted)' }}>
                    Page {currentPage} / {pdfRef.current?.numPages || '—'}
                </span>
            </div>

            {/* Canvas */}
            <canvas ref={canvasRef} className="pdf-page-canvas rounded-lg" />
        </div>
    )
}

export default PDFViewer