export const Spinner = ({ size = 20 }) => (
    <div className="animate-spin rounded-full border-2"
        style={{ width: size, height: size, borderColor: 'var(--border)', borderTopColor: 'var(--accent)', flexShrink: 0 }} />
)

export const BookCardSkeleton = () => (
    <div className="card overflow-hidden">
        <div className="skeleton aspect-[3/4]" />
        <div className="p-3 space-y-2">
            <div className="skeleton h-3 w-16 rounded" />
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton h-7 w-full rounded-lg" />
        </div>
    </div>
)

export const PageLoader = () => (
    <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
            <Spinner size={32} />
            <p className="font-sans text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</p>
        </div>
    </div>
)