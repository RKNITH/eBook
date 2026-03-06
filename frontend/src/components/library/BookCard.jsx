import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Heart, Star, Clock } from 'lucide-react'

const CATEGORY_COLORS = {
    Mathematics: '#4a7a5a',
    Physics: '#4a6a9a',
    Chemistry: '#8a5a4a',
    Literature: '#7a4a8a',
    Philosophy: '#6a6a4a',
    Programming: '#4a7a7a',
    History: '#9a7a4a',
    'Competitive Exams': '#7a4a4a',
    Biology: '#5a8a4a',
    Economics: '#7a6a4a',
    Other: '#7a7a7a',
}

const BookCard = ({ book, progress, isFavorite, onFavorite, delay = 0 }) => {
    const color = CATEGORY_COLORS[book.category] || '#7a7a7a'
    const pct = progress?.percentage || 0

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.35 }}
            className="card group hover:shadow-lg overflow-hidden flex flex-col"
        >
            {/* Cover */}
            <Link to={`/books/${book._id}`} className="block relative aspect-[3/4] overflow-hidden">
                {book.coverImage?.url ? (
                    <img src={book.coverImage.url} alt={book.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4"
                        style={{ background: `linear-gradient(135deg, ${color}22, ${color}44)` }}>
                        <BookOpen size={36} style={{ color }} className="mb-2 opacity-60" />
                        <p className="font-display text-sm text-center font-semibold leading-tight" style={{ color }}>
                            {book.title}
                        </p>
                    </div>
                )}
                {/* Format badge */}
                <span className="absolute top-2 left-2 text-xs font-mono font-bold uppercase px-2 py-0.5 rounded"
                    style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}>
                    {book.file?.format || 'pdf'}
                </span>
                {book.hasLatex && (
                    <span className="absolute top-2 right-2 text-xs font-mono font-bold px-2 py-0.5 rounded"
                        style={{ background: 'rgba(74,122,90,0.85)', color: '#fff' }}>
                        TeX
                    </span>
                )}
            </Link>

            {/* Info */}
            <div className="p-3 flex flex-col flex-1 gap-2">
                <div className="flex-1">
                    <span className="tag text-xs mb-1">{book.category}</span>
                    <Link to={`/books/${book._id}`}>
                        <h3 className="font-display font-semibold text-sm leading-tight line-clamp-2 mt-1 hover:underline"
                            style={{ color: 'var(--text-primary)' }}>
                            {book.title}
                        </h3>
                    </Link>
                    <p className="font-sans text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>{book.author}</p>
                </div>

                {/* Progress bar */}
                {pct > 0 && (
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-sans flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                                <Clock size={10} />{pct}% read
                            </span>
                        </div>
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                    <Link to={`/reader/${book._id}`}
                        className="flex-1 text-center text-xs font-sans font-medium py-1.5 rounded-lg transition-all"
                        style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--accent)' && (e.currentTarget.style.color = '#fff')}
                    >
                        {pct > 0 ? 'Continue' : 'Read'}
                    </Link>
                    {onFavorite && (
                        <button onClick={() => onFavorite(book._id)}
                            className="p-1.5 rounded-lg transition-all"
                            style={{ background: isFavorite ? '#fff0f0' : 'var(--bg-secondary)', color: isFavorite ? '#e05555' : 'var(--text-muted)' }}>
                            <Heart size={14} fill={isFavorite ? '#e05555' : 'none'} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    )
}

export default BookCard