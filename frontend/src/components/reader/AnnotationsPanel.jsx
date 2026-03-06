import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, Pencil, Highlighter, StickyNote, Bookmark, Check } from 'lucide-react'
import { useReader } from '../../context/ReaderContext'

const TABS = ['highlights', 'notes', 'bookmarks']

const AnnotationsPanel = ({ bookId, onJumpToPage, onClose }) => {
    const { annotations, removeAnnotation, updateAnnotation } = useReader()
    const [activeTab, setActiveTab] = useState('highlights')
    const [editingId, setEditingId] = useState(null)
    const [editText, setEditText] = useState('')

    const COLORS = { yellow: '#fef08a', green: '#bbf7d0', blue: '#bfdbfe', pink: '#fbcfe8', orange: '#fed7aa' }

    const items = annotations[activeTab] || []

    const startEdit = (item) => {
        setEditingId(item._id)
        setEditText(item.note || item.label || '')
    }

    const saveEdit = async (item) => {
        const type = activeTab.slice(0, -1) // remove trailing 's'
        const field = type === 'bookmark' ? 'label' : 'note'
        await updateAnnotation(item._id, { [field]: editText }, type)
        setEditingId(null)
    }

    const TabIcon = { highlights: Highlighter, notes: StickyNote, bookmarks: Bookmark }

    return (
        <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 w-80 z-50 shadow-xl border-r flex flex-col"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>

            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="font-display font-semibold text-base" style={{ color: 'var(--text-primary)' }}>Annotations</h3>
                <button onClick={onClose} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }}>
                    <X size={16} />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
                {TABS.map(tab => {
                    const Icon = TabIcon[tab]
                    const count = annotations[tab]?.length || 0
                    return (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-sans font-medium transition-all capitalize border-b-2"
                            style={{
                                borderColor: activeTab === tab ? 'var(--accent)' : 'transparent',
                                color: activeTab === tab ? 'var(--accent)' : 'var(--text-muted)',
                            }}>
                            <Icon size={12} />
                            {tab} {count > 0 && <span className="tag text-xs px-1.5 py-0">{count}</span>}
                        </button>
                    )
                })}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 gap-2">
                        <p className="font-sans text-sm" style={{ color: 'var(--text-muted)' }}>No {activeTab} yet</p>
                    </div>
                ) : (
                    items.map(item => (
                        <motion.div key={item._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="rounded-xl p-3 border group"
                            style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>

                            {/* Header */}
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                                <button onClick={() => onJumpToPage(item.page)}
                                    className="text-xs font-sans font-medium hover:underline"
                                    style={{ color: 'var(--accent)' }}>
                                    Page {item.page}
                                </button>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => startEdit(item)} className="p-1 rounded" style={{ color: 'var(--text-muted)' }}>
                                        <Pencil size={12} />
                                    </button>
                                    <button onClick={() => removeAnnotation(item._id, activeTab.slice(0, -1))}
                                        className="p-1 rounded" style={{ color: '#e05555' }}>
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            {item.selectedText && (
                                <p className="text-xs font-body italic mb-1 line-clamp-3 px-2 py-1 rounded"
                                    style={{ borderLeft: `3px solid ${COLORS[item.color] || '#fef08a'}`, background: `${COLORS[item.color] || '#fef08a'}33`, color: 'var(--text-primary)' }}>
                                    "{item.selectedText}"
                                </p>
                            )}

                            {editingId === item._id ? (
                                <div className="flex gap-1.5 mt-1">
                                    <input value={editText} onChange={e => setEditText(e.target.value)}
                                        className="input-field text-xs flex-1 py-1.5" />
                                    <button onClick={() => saveEdit(item)} className="p-1.5 rounded-lg"
                                        style={{ background: 'var(--accent)', color: '#fff' }}>
                                        <Check size={12} />
                                    </button>
                                </div>
                            ) : (
                                (item.note || item.label) && (
                                    <p className="text-xs font-sans mt-1" style={{ color: 'var(--text-secondary)' }}>
                                        {item.note || item.label}
                                    </p>
                                )
                            )}
                        </motion.div>
                    ))
                )}
            </div>
        </motion.div>
    )
}

export default AnnotationsPanel