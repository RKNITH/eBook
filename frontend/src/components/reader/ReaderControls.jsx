import { Link } from 'react-router-dom'
import { ArrowLeft, List, Bookmark, Highlighter, Search, Settings, ChevronLeft, ChevronRight } from 'lucide-react'
import { useReader } from '../../context/ReaderContext'

const ReaderControls = ({ book, onBookmark }) => {
    const {
        currentPage, setCurrentPage, totalPages,
        showTOC, setShowTOC,
        showAnnotations, setShowAnnotations,
        showSearch, setShowSearch,
        annotations,
    } = useReader()

    const pct = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0

    const iconBtn = (onClick, Icon, label, active = false) => (
        <button onClick={onClick} title={label}
            className="p-2 rounded-lg transition-all text-sm"
            style={{
                background: active ? 'var(--accent-light)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-secondary)' }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
        >
            <Icon size={16} />
        </button>
    )

    return (
        <div className="sticky top-0 z-40 border-b px-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2 h-12">
                {/* Back */}
                <Link to={`/books/${book?._id}`} className="flex items-center gap-1 text-xs font-sans mr-2"
                    style={{ color: 'var(--text-muted)' }}>
                    <ArrowLeft size={14} />
                    <span className="hidden sm:block">Back</span>
                </Link>

                {/* Title */}
                <div className="flex-1 min-w-0">
                    <p className="font-display text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {book?.title}
                    </p>
                </div>

                {/* Page nav */}
                <div className="flex items-center gap-1 border rounded-lg px-2 py-1" style={{ borderColor: 'var(--border)' }}>
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage <= 1}
                        className="disabled:opacity-30" style={{ color: 'var(--text-secondary)' }}>
                        <ChevronLeft size={14} />
                    </button>
                    <input type="number" value={currentPage} min={1} max={totalPages || 1}
                        onChange={e => {
                            const v = parseInt(e.target.value)
                            if (v >= 1 && v <= totalPages) setCurrentPage(v)
                        }}
                        className="w-10 text-center text-xs font-mono outline-none bg-transparent"
                        style={{ color: 'var(--text-primary)' }} />
                    <span className="text-xs font-sans" style={{ color: 'var(--text-muted)' }}>/{totalPages}</span>
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages}
                        className="disabled:opacity-30" style={{ color: 'var(--text-secondary)' }}>
                        <ChevronRight size={14} />
                    </button>
                </div>

                {/* Action buttons */}
                <div className="flex items-center">
                    {iconBtn(() => setShowSearch(s => !s), Search, 'Search', showSearch)}
                    {iconBtn(onBookmark, Bookmark, `Bookmark page ${currentPage}`, annotations.bookmarks.some(b => b.page === currentPage))}
                    {iconBtn(() => setShowAnnotations(s => !s), Highlighter, 'Annotations', showAnnotations)}
                    {iconBtn(() => setShowTOC(s => !s), List, 'Table of Contents', showTOC)}
                </div>
            </div>

            {/* Progress bar */}
            <div className="h-0.5 -mx-4" style={{ background: 'var(--border)' }}>
                <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
            </div>
        </div>
    )
}

export default ReaderControls