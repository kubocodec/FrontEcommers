import { useQuery } from '@tanstack/react-query'
import { Package, ShoppingBag, Tag, TrendingUp } from 'lucide-react'
import { adminProductsApi, adminOrdersApi, adminCouponsApi } from '../../api/admin'
import { formatCurrency } from '../../utils/formatCurrency'
import AdminSidebar from '../../components/admin/AdminSidebar'
import StatCard from '../../components/admin/StatCard'
import { Badge } from '../../components/ui/Badge'
import { formatDateTime } from '../../utils/formatDate'
import type { OrderStatus } from '../../types'

const statusMap: Record<OrderStatus, { label: string; variant: 'default' | 'warning' | 'success' | 'danger' | 'accent' }> = {
  PENDING: { label: 'Pendiente', variant: 'warning' },
  PAID: { label: 'Pagado', variant: 'accent' },
  SHIPPED: { label: 'Enviado', variant: 'accent' },
  DELIVERED: { label: 'Entregado', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'danger' },
}

export default function AdminDashboard() {
  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => adminProductsApi.getAll(),
  })

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => adminOrdersApi.getAll(),
  })

  const { data: coupons } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: adminCouponsApi.getAll,
  })

  const revenue = orders?.content
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, o) => acc + o.total, 0) ?? 0

  return (
    <div className="flex min-h-screen bg-bg">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text">Dashboard</h1>
            <p className="text-sm text-text-subtle mt-1">Resumen general de la tienda</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <StatCard
              title="Ingresos totales"
              value={formatCurrency(revenue)}
              icon={<TrendingUp size={20} />}
            />
            <StatCard
              title="Pedidos"
              value={orders?.totalElements ?? 0}
              icon={<ShoppingBag size={20} />}
            />
            <StatCard
              title="Productos"
              value={products?.totalElements ?? 0}
              icon={<Package size={20} />}
            />
            <StatCard
              title="Cupones activos"
              value={coupons?.filter((c) => c.active).length ?? 0}
              icon={<Tag size={20} />}
            />
          </div>

          {/* Recent orders */}
          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-text">Pedidos recientes</h2>
            </div>
            <div className="divide-y divide-border">
              {orders?.content.slice(0, 10).map((order) => {
                const st = statusMap[order.status]
                return (
                  <div key={order.id} className="flex items-center justify-between px-6 py-4">
                    <div>
                      <p className="text-sm text-text">Pedido #{order.id}</p>
                      <p className="text-xs text-text-subtle">{order.userEmail}</p>
                      <p className="text-xs text-text-subtle">{formatDateTime(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium text-text">
                        {formatCurrency(order.total)}
                      </span>
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
