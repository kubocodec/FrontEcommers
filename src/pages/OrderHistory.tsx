import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, ChevronDown, ChevronUp, X } from 'lucide-react'
import { ordersApi } from '../api/orders'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDateTime } from '../utils/formatDate'
import { useToast } from '../components/ui/Toast'
import PageTransition from '../components/layout/PageTransition'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import type { OrderResponse, OrderStatus } from '../types'

const statusMap: Record<OrderStatus, { label: string; variant: 'default' | 'warning' | 'success' | 'danger' | 'accent' }> = {
  PENDING: { label: 'Pendiente', variant: 'warning' },
  PAID: { label: 'Pagado', variant: 'accent' },
  SHIPPED: { label: 'Enviado', variant: 'accent' },
  DELIVERED: { label: 'Entregado', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'danger' },
}

function OrderCard({ order }: { order: OrderResponse }) {
  const [expanded, setExpanded] = useState(false)
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancel(order.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      success('Pedido cancelado')
    },
    onError: () => error('Error', 'No se pudo cancelar el pedido'),
  })

  const status = statusMap[order.status]

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 text-left"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <Package size={18} className="text-accent" />
          </div>
          <div>
            <p className="text-sm font-medium text-text">Pedido #{order.id}</p>
            <p className="text-xs text-text-subtle mt-0.5">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-text">{formatCurrency(order.total)}</p>
            <p className="text-xs text-text-subtle">{order.items.length} {order.items.length === 1 ? 'ítem' : 'ítems'}</p>
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
          {expanded ? <ChevronUp size={16} className="text-text-subtle" /> : <ChevronDown size={16} className="text-text-subtle" />}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-5 pb-5 pt-4 space-y-4">
              {/* Items */}
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-text-subtle">
                      {item.productName}{' '}
                      <span className="text-text-subtle/60">x{item.quantity}</span>
                    </span>
                    <span className="text-text">{formatCurrency(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-border pt-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-text-subtle">Subtotal</span>
                  <span className="text-text">{formatCurrency(order.subtotal)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-400">Descuento</span>
                    <span className="text-green-400">-{formatCurrency(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold">
                  <span className="text-text">Total</span>
                  <span className="text-text">{formatCurrency(order.total)}</span>
                </div>
              </div>

              {/* Shipping */}
              {order.shippingAddressLine1 && (
                <div className="bg-bg border border-border rounded-lg p-3">
                  <p className="text-xs font-medium text-text-subtle mb-1 uppercase tracking-wider">
                    Dirección de envío
                  </p>
                  <p className="text-sm text-text">{order.shippingFullName}</p>
                  <p className="text-xs text-text-subtle">{order.shippingAddressLine1}</p>
                  <p className="text-xs text-text-subtle">
                    {order.shippingCity}, {order.shippingState} {order.shippingZipCode}
                  </p>
                </div>
              )}

              {/* Cancel */}
              {order.status === 'PENDING' && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => cancelMutation.mutate()}
                  loading={cancelMutation.isPending}
                >
                  <X size={14} />
                  Cancelar pedido
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function OrderHistory() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.getAll(),
  })

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-text mb-8">Mis pedidos</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-surface border border-border rounded-xl animate-pulse" />
              ))}
            </div>
          ) : !data?.content.length ? (
            <div className="text-center py-20">
              <Package size={48} className="text-border mx-auto mb-4" />
              <p className="text-text-subtle">Aún no tienes pedidos</p>
            </div>
          ) : (
            <div className="space-y-4">
              {data.content.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
