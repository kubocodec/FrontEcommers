import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ShoppingBag,
  Tag,
  ArrowLeft,
} from 'lucide-react'

const links = [
  { to: '/admin', icon: <LayoutDashboard size={18} />, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: <Package size={18} />, label: 'Productos' },
  { to: '/admin/categories', icon: <FolderOpen size={18} />, label: 'Categorías' },
  { to: '/admin/orders', icon: <ShoppingBag size={18} />, label: 'Pedidos' },
  { to: '/admin/coupons', icon: <Tag size={18} />, label: 'Cupones' },
]

export default function AdminSidebar() {
  return (
    <aside className="w-60 shrink-0 bg-surface border-r border-border min-h-screen flex flex-col">
      <div className="px-5 py-6 border-b border-border">
        <span className="text-lg font-bold">
          <span className="text-gradient"></span>
          <span className="text-accent">.</span>
        </span>
        <p className="text-xs text-text-subtle mt-0.5">Panel de administración</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive
                ? 'bg-accent/10 text-accent border border-accent/20'
                : 'text-text-subtle hover:text-text hover:bg-white/5'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-5">
        <NavLink
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-subtle hover:text-text hover:bg-white/5 transition-colors"
        >
          <ArrowLeft size={18} />
          Volver a la tienda
        </NavLink>
      </div>
    </aside>
  )
}
