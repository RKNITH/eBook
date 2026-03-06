import { motion } from 'framer-motion'
import { X, Sun, Moon, Coffee } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const ReaderSettings = ({ onClose }) => {
    const { user, updateReaderSettings } = useAuth()
    const s = user?.readerSettings || {}

    const update = async (patch) => {
        try { await updateReaderSettings(patch) }
        catch { toast.error('Failed to update setting') }
    }

    const themes = [
        { key: 'light', label: 'Light', icon: Sun, bg: '#fefcf8', color: '#1a130d' },
        { key: 'dark', label: 'Dark', icon: Moon, bg: '#0f0d0a', color: '#f7f4f0' },
        { key: 'sepia', label: 'Sepia', icon: Coffee, bg: '#f4ede0', color: '#2c1f0e' },
    ]

    const fonts = ['serif', 'sans-serif', 'monospace', 'dyslexic']
    const sizes = [12, 14, 16, 18, 20, 24, 28]
    const spacings = [1.2, 1.4, 1.6, 1.8, 2.0]

    return (
        <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-72 z-50 shadow-xl border-l flex flex-col"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>

            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="font-display font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
                    Reader Settings
                </h3>
                <button onClick={onClose} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }}>
                    <X size={16} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">

                {/* Theme */}
                <div>
                    <label className="label">Theme</label>
                    <div className="flex gap-2">
                        {themes.map(({ key, label, icon: Icon, bg, color }) => (
                            <button key={key} onClick={() => update({ theme: key })}
                                className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all"
                                style={{
                                    background: bg, color,
                                    borderColor: s.theme === key ? 'var(--accent)' : 'var(--border)',
                                }}>
                                <Icon size={14} />
                                <span className="text-xs font-sans">{label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Font size */}
                <div>
                    <label className="label">Font Size: {s.fontSize || 16}px</label>
                    <div className="flex flex-wrap gap-1.5">
                        {sizes.map(sz => (
                            <button key={sz} onClick={() => update({ fontSize: sz })}
                                className="px-3 py-1.5 rounded-lg text-xs font-mono border transition-all"
                                style={{
                                    borderColor: s.fontSize === sz ? 'var(--accent)' : 'var(--border)',
                                    background: s.fontSize === sz ? 'var(--accent-light)' : 'var(--bg-secondary)',
                                    color: s.fontSize === sz ? 'var(--accent)' : 'var(--text-secondary)',
                                }}>
                                {sz}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Font family */}
                <div>
                    <label className="label">Font Family</label>
                    <div className="flex flex-col gap-1.5">
                        {fonts.map(f => (
                            <button key={f} onClick={() => update({ fontFamily: f })}
                                className="text-left px-3 py-2 rounded-lg border text-sm transition-all"
                                style={{
                                    fontFamily: f === 'sans-serif' ? 'DM Sans' : f === 'monospace' ? 'JetBrains Mono' : f,
                                    borderColor: s.fontFamily === f ? 'var(--accent)' : 'var(--border)',
                                    background: s.fontFamily === f ? 'var(--accent-light)' : 'var(--bg-secondary)',
                                    color: s.fontFamily === f ? 'var(--accent)' : 'var(--text-primary)',
                                }}>
                                {f === 'sans-serif' ? 'Sans Serif' : f.charAt(0).toUpperCase() + f.slice(1)}
                                <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>Aa</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Line spacing */}
                <div>
                    <label className="label">Line Spacing: {s.lineSpacing || 1.5}</label>
                    <input type="range" min={1.2} max={2.0} step={0.1}
                        value={s.lineSpacing || 1.5}
                        onChange={e => update({ lineSpacing: parseFloat(e.target.value) })}
                        className="w-full accent-green-600" />
                    <div className="flex justify-between text-xs font-mono mt-1" style={{ color: 'var(--text-muted)' }}>
                        <span>Compact</span><span>Spacious</span>
                    </div>
                </div>

                {/* Reading mode */}
                <div>
                    <label className="label">Reading Mode</label>
                    <div className="flex gap-2">
                        {['scroll', 'page'].map(mode => (
                            <button key={mode} onClick={() => update({ readingMode: mode })}
                                className="flex-1 py-2 rounded-lg border text-xs font-sans font-medium transition-all capitalize"
                                style={{
                                    borderColor: s.readingMode === mode ? 'var(--accent)' : 'var(--border)',
                                    background: s.readingMode === mode ? 'var(--accent-light)' : 'var(--bg-secondary)',
                                    color: s.readingMode === mode ? 'var(--accent)' : 'var(--text-secondary)',
                                }}>
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>

            </div>
        </motion.div>
    )
}

export default ReaderSettings