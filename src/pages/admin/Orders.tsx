import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, CreditCard } from 'lucide-react'
import { adminOrdersApi } from '../../api/admin'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDateTime } from '../../utils/formatDate'
import { useToast } from '../../components/ui/Toast'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import type { OrderResponse, OrderStatus } from '../../types'

const statusMap: Record<OrderStatus, { label: string; variant: 'default' | 'warning' | 'success' | 'danger' | 'accent' }> = {
  PENDING: { label: 'Pendiente', variant: 'warning' },
  PAID: { label: 'Pagado', variant: 'accent' },
  SHIPPED: { label: 'Enviado', variant: 'accent' },
  DELIVERED: { label: 'Entregado', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'danger' },
}

function PaymentModal({
  open,
  onClose,
  orderId,
  amount,
}: {
  open: boolean
  onClose: () => void
  orderId: number
  amount: number
}) {
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  const [provider, setProvider] = useState('CASH')
  const [txId, setTxId] = useState('')
  const [notes, setNotes] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      adminOrdersApi.registerPayment(orderId, {
        provider,
        externalTransactionId: txId || undefined,
        amount,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      success('Pago registrado')
      onClose()
    },
    onError: () => error('Error', 'No se pudo registrar el pago'),
  })

  return (
    <Modal open={open} onClose={onClose} title={`Registrar pago — Pedido #${orderId}`}>
      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            Proveedor
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent"
          >
            {['CASH', 'BANK_TRANSFER', 'STRIPE', 'PAYPAL', 'OTHER'].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            ID de transacción (opcional)
          </label>
          <input
            value={txId}
            onChange={(e) => setTxId(e.target.value)}
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            Notas (opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent resize-none"
          />
        </div>
        <p className="text-sm text-text-subtle">
          Monto: <span className="font-semibold text-text">{formatCurrency(amount)}</span>
        </p>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => mutation.mutate()} loading={mutation.isPending}>
            Confirmar pago
          </Button>
        </div>
      </div>
    </Modal>
  )
}

function OrderRow({ order }: { order: OrderResponse }) {
  const [expanded, setExpanded] = useState(false)
  const [paymentModal, setPaymentModal] = useState(false)
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  const st = statusMap[order.status]

  const statusMutation = useMutation({
    mutationFn: (status: string) => adminOrdersApi.updateStatus(order.id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      success('Estado actualizado')
    },
    onError: () => error('Error', 'No se pudo actualizar'),
  })

  return (
    <>
      <div className="border-b border-border last:border-0">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/2 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm font-medium text-text">#{order.id}</p>
              <p className="text-xs text-text-subtle">{order.userEmail}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-text hidden sm:block">{formatDateTime(order.createdAt)}</span>
            <span className="text-sm font-medium text-text">{formatCurrency(order.total)}</span>
            <Badge variant={st.variant}>{st.label}</Badge>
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
              <div className="px-6 pb-5 space-y-4">
                {/* Items */}
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-text-subtle">
                        {item.productName} x{item.quantity}
                      </span>
                      <span className="text-text">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                {/* Shipping */}
                {order.shippingAddressLine1 && (
                  <div className="bg-bg border border-border rounded-lg p-3 text-xs text-text-subtle">
                    <p className="font-medium text-text mb-1">Envío a</p>
                    <p>{order.shippingFullName} — {order.shippingPhone}</p>
                    <p>{order.shippingAddressLine1}, {order.shippingCity}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  {order.status === 'PENDING' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPaymentModal(true)}
                    >
                      <CreditCard size={14} />
                      Registrar pago
                    </Button>
                  )}
                  {order.status === 'PAID' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => statusMutation.mutate('SHIPPED')}
                      loading={statusMutation.isPending}
                    >
                      Marcar enviado
                    </Button>
                  )}
                  {order.status === 'SHIPPED' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => statusMutation.mutate('DELIVERED')}
                      loading={statusMutation.isPending}
                    >
                      Marcar entregado
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <PaymentModal
        open={paymentModal}
        onClose={() => setPaymentModal(false)}
        orderId={order.id}
        amount={order.total}
      />
    </>
  )
}

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, statusFilter],
    queryFn: () => adminOrdersApi.getAll(page, statusFilter || undefined),
  })

  const statuses: { value: string; label: string }[] = [
    { value: '', label: 'Todos' },
    { value: 'PENDING', label: 'Pendiente' },
    { value: 'PAID', label: 'Pagado' },
    { value: 'SHIPPED', label: 'Enviado' },
    { value: 'DELIVERED', label: 'Entregado' },
    { value: 'CANCELLED', label: 'Cancelado' },
  ]

  return (
    <div className="flex min-h-screen bg-bg">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text">Pedidos</h1>
            <p className="text-sm text-text-subtle mt-1">
              {data?.totalElements ?? 0} pedidos en total
            </p>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {statuses.map((s) => (
              <button
                key={s.value}
                onClick={() => {
                  setStatusFilter(s.value)
                  setPage(0)
                }}
                className={`px-4 py-1.5 rounded-full text-xs border transition-colors ${
                  statusFilter === s.value
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border text-text-subtle hover:border-text-subtle'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            {isLoading ? (
              <div className="space-y-px">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-16 bg-surface border-b border-border animate-pulse" />
                ))}
              </div>
            ) : (
              data?.content.map((order) => <OrderRow key={order.id} order={order} />)
            )}
          </div>

          {data && data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                Anterior
              </Button>
              <span className="px-4 py-2 text-sm text-text-subtle">
                {page + 1} / {data.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
