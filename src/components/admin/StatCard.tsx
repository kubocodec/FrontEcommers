interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: string
}

export default function StatCard({ title, value, icon, trend }: StatCardProps) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-text-subtle uppercase tracking-wider mb-2">
            {title}
          </p>
          <p className="text-2xl font-bold text-text">{value}</p>
          {trend && <p className="text-xs text-text-subtle mt-1">{trend}</p>}
        </div>
        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
          {icon}
        </div>
      </div>
    </div>
  )
}
