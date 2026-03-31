type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'outline'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-surface text-text-subtle border border-border',
  accent: 'bg-accent/20 text-accent border border-accent/30',
  success: 'bg-green-900/30 text-green-400 border border-green-900/50',
  warning: 'bg-yellow-900/30 text-yellow-400 border border-yellow-900/50',
  danger: 'bg-red-900/30 text-red-400 border border-red-900/50',
  outline: 'bg-transparent text-text border border-border',
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
