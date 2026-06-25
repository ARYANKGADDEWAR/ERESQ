import { forwardRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

// ─── Button ──────────────────────────────────────────────
export function Button({ variant = 'ghost', size = 'md', loading, disabled, children, className, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none'
  const variants = {
    primary: 'btn-primary',
    cyan: 'btn-cyan',
    ghost: 'btn-ghost',
    danger: 'flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all duration-200 active:scale-95 bg-red-600/80 hover:bg-red-600 border border-red-500/30',
    success: 'flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all duration-200 active:scale-95 bg-green-600/80 hover:bg-green-600 border border-green-500/30',
  }
  const sizes = {
    xs: 'px-3 py-1.5 text-xs',
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg',
  }
  return (
    <button className={clsx(base, variants[variant], sizes[size], className)} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
    </button>
  )
}

// ─── Badge / Pill ────────────────────────────────────────
export function Badge({ status, children, className }) {
  const styles = {
    online: 'pill-green',
    available: 'pill-green',
    active: 'pill-green',
    busy: 'pill-amber',
    limited: 'pill-amber',
    offline: 'bg-white/5 text-gray-500 border border-white/10 pill',
    critical: 'pill-red',
    emergency: 'pill-red',
    pending: 'pill-blue',
    resolved: 'pill-cyan',
    info: 'pill-blue',
  }
  return (
    <span className={clsx('pill', styles[status] || 'pill-blue', className)}>
      {(status === 'online' || status === 'available' || status === 'active') && (
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
      )}
      {(status === 'critical' || status === 'emergency') && (
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block animate-pulse" />
      )}
      {children}
    </span>
  )
}

// ─── Input ───────────────────────────────────────────────
export const Input = forwardRef(({ label, error, icon: Icon, className, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && <label className="block text-xs font-semibold text-gray-400 tracking-wide uppercase">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />}
      <input
        ref={ref}
        className={clsx('input-field', Icon && 'pl-10', error && 'border-red-500/50 focus:border-red-500', className)}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
))
Input.displayName = 'Input'

// ─── Select ──────────────────────────────────────────────
export const Select = forwardRef(({ label, error, children, className, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && <label className="block text-xs font-semibold text-gray-400 tracking-wide uppercase">{label}</label>}
    <select
      ref={ref}
      className={clsx('input-field appearance-none cursor-pointer', error && 'border-red-500/50', className)}
      {...props}
    >
      {children}
    </select>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
))
Select.displayName = 'Select'

// ─── Textarea ────────────────────────────────────────────
export const Textarea = forwardRef(({ label, error, className, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && <label className="block text-xs font-semibold text-gray-400 tracking-wide uppercase">{label}</label>}
    <textarea
      ref={ref}
      className={clsx('input-field resize-none', error && 'border-red-500/50', className)}
      {...props}
    />
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
))
Textarea.displayName = 'Textarea'

// ─── Toggle ──────────────────────────────────────────────
export function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer group">
      <div>
        {label && <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">{label}</p>}
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400',
          checked ? 'bg-gradient-to-r from-green-500 to-green-400' : 'bg-white/10'
        )}
      >
        <span className={clsx(
          'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300',
          checked && 'translate-x-5'
        )} />
      </button>
    </label>
  )
}

// ─── Modal ───────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md', className }) {
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl', full: 'max-w-4xl' }
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            className={clsx('relative w-full glass-card-elevated p-6 z-10', sizes[size], className)}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            {(title || onClose) && (
              <div className="flex items-center justify-between mb-5">
                {title && <h3 className="text-lg font-bold text-white">{title}</h3>}
                {onClose && (
                  <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors ml-auto">
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                )}
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Spinner ─────────────────────────────────────────────
export function Spinner({ size = 'md', color = 'cyan' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  const colors = { cyan: 'border-cyan-400', red: 'border-red-400', white: 'border-white' }
  return (
    <div className={clsx('rounded-full border-2 border-transparent animate-spin', sizes[size], colors[color])}
      style={{ borderTopColor: 'currentColor' }} />
  )
}

// ─── Card ────────────────────────────────────────────────
export function Card({ children, className, glow, onClick }) {
  return (
    <motion.div
      className={clsx('glass-card p-5', glow && 'neon-border-cyan shadow-cyan', className)}
      onClick={onClick}
      whileHover={onClick ? { y: -2 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {children}
    </motion.div>
  )
}

// ─── StatCard ────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'cyan', delta, deltaType = 'up', sublabel }) {
  const colors = {
    cyan: { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
    red: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
    green: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
    amber: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    purple: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  }
  const c = colors[color]
  return (
    <motion.div className="glass-card p-5 space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</p>
        {Icon && (
          <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center border', c.bg, c.border)}>
            <Icon className={clsx('w-4 h-4', c.text)} />
          </div>
        )}
      </div>
      <div>
        <p className={clsx('text-3xl font-black tracking-tight', c.text)}>{value}</p>
        {sublabel && <p className="text-xs text-gray-500 mt-1">{sublabel}</p>}
      </div>
      {delta && (
        <p className={clsx('text-xs font-semibold', deltaType === 'up' ? 'text-green-400' : 'text-red-400')}>
          {deltaType === 'up' ? '↑' : '↓'} {delta}
        </p>
      )}
    </motion.div>
  )
}

// ─── Progress Bar ────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = 'cyan', label, showPercent }) {
  const pct = Math.min(100, (value / max) * 100)
  const colors = {
    cyan: 'from-cyan-500 to-blue-500',
    red: 'from-red-500 to-red-400',
    green: 'from-green-500 to-green-400',
    amber: 'from-amber-500 to-amber-400',
  }
  return (
    <div className="space-y-1.5">
      {(label || showPercent) && (
        <div className="flex justify-between text-xs">
          {label && <span className="text-gray-400">{label}</span>}
          {showPercent && <span className="text-gray-500">{Math.round(pct)}%</span>}
        </div>
      )}
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className={clsx('h-full rounded-full bg-gradient-to-r', colors[color])}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

// ─── Empty State ─────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
          <Icon className="w-7 h-7 text-gray-500" />
        </div>
      )}
      <div>
        <p className="text-base font-semibold text-gray-300">{title}</p>
        {description && <p className="text-sm text-gray-500 mt-1 max-w-xs">{description}</p>}
      </div>
      {action}
    </div>
  )
}

// ─── Tab Group ───────────────────────────────────────────
export function TabGroup({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 p-1 bg-white/[0.04] border border-white/[0.07] rounded-xl">
      {tabs.map(tab => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex-1 justify-center',
            active === tab.value
              ? 'bg-white/10 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-300'
          )}
        >
          {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
          {tab.label}
        </button>
      ))}
    </div>
  )
}
