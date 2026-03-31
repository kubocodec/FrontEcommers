import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore } from '../../store/authStore'
import { cartApi } from '../../api/cart'
import { formatCurrency } from '../../utils/formatCurrency'
import CartItemRow from './CartItemRow'
import { Button } from '../ui/Button'

export default function CartDrawer() {
  const { isOpen, close } = useCartStore()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const queryClient = useQueryClient()

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  })

  const clearMutation = useMutation({
    mutationFn: cartApi.clear,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={close}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-surface border-l border-border flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} className="text-accent" />
                <h2 className="text-base font-semibold text-text">
                  Mi carrito
                  {cart && cart.totalItems > 0 && (
                    <span className="ml-2 text-text-subtle font-normal text-sm">
                      ({cart.totalItems} {cart.totalItems === 1 ? 'ítem' : 'ítems'})
                    </span>
                  )}
                </h2>
              </div>
              <button onClick={close} className="p-1 text-text-subtle hover:text-text transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !cart || cart.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center gap-3">
                  <ShoppingBag size={40} className="text-border" />
                  <p className="text-sm text-text-subtle">Tu carrito está vacío</p>
                  <Link
                    to="/catalog"
                    onClick={close}
                    className="text-sm text-text-subtle hover:text-text transition-colors underline underline-offset-4"
                  >
                    Ver catálogo
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.items.map((item) => (
                    <CartItemRow key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart && cart.items.length > 0 && (
              <div className="border-t border-border px-6 py-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-text-subtle">Subtotal</span>
                  <span className="text-lg font-semibold text-text">
                    {formatCurrency(cart.totalAmount)}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  onClick={close}
                  className="flex items-center justify-center w-full bg-accent text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-accent/90 transition-colors glow-accent"
                >
                  Proceder al pago
                </Link>

                <button
                  onClick={() => clearMutation.mutate()}
                  className="w-full text-xs text-text-subtle hover:text-red-400 transition-colors text-center"
                >
                  Vaciar carrito
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
