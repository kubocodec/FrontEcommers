import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, Tag, ChevronRight, Plus } from 'lucide-react'
import { cartApi } from '../api/cart'
import { ordersApi } from '../api/orders'
import { addressesApi } from '../api/addresses'
import { couponsApi } from '../api/coupons'
import { formatCurrency } from '../utils/formatCurrency'
import { useToast } from '../components/ui/Toast'
import PageTransition from '../components/layout/PageTransition'
import { Button } from '../components/ui/Button'
import type { UserAddressResponse } from '../types'

export default function Checkout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState<{
    code: string
    discount: number
    final: number
  } | null>(null)

  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: cartApi.get })
  const { data: addresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressesApi.getAll,
  })

  useEffect(() => {
    if (addresses && !selectedAddressId) {
      const def = addresses.find((a) => a.defaultAddress)
      if (def) setSelectedAddressId(def.id)
    }
  }, [addresses]) // eslint-disable-line react-hooks/exhaustive-deps

  const couponMutation = useMutation({
    mutationFn: () => couponsApi.validate(couponCode, cart?.totalAmount ?? 0),
    onSuccess: (data) => {
      if (data.valid) {
        setCouponApplied({ code: couponCode, discount: data.discountAmount, final: data.finalAmount })
        success('Cupón aplicado', `Descuento: ${formatCurrency(data.discountAmount)}`)
      } else {
        error('Cupón inválido', data.message)
      }
    },
    onError: () => error('Error', 'No se pudo validar el cupón'),
  })

  const orderMutation = useMutation({
    mutationFn: () =>
      ordersApi.create({
        addressId: selectedAddressId!,
        couponCode: couponApplied?.code,
      }),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      success('Pedido creado', `Orden #${order.id}`)
      navigate(`/orders`)
    },
    onError: () => error('Error', 'No se pudo crear el pedido'),
  })

  const subtotal = cart?.totalAmount ?? 0
  const discount = couponApplied?.discount ?? 0
  const total = couponApplied?.final ?? subtotal

  if (!cart || cart.items.length === 0) {
    return (
      <PageTransition>
        <div className="min-h-screen pt-24 flex items-center justify-center">
          <div className="text-center">
            <p className="text-text-subtle mb-4">Tu carrito está vacío</p>
            <Button onClick={() => navigate('/catalog')} variant="secondary">
              Ver catálogo
            </Button>
          </div>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-text mb-10">Finalizar compra</h1>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Left col */}
            <div className="lg:col-span-3 space-y-6">
              {/* Address */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <MapPin size={18} className="text-accent" />
                  <h2 className="font-semibold text-text">Dirección de envío</h2>
                </div>

                {!addresses?.length ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-text-subtle mb-3">
                      No tienes direcciones guardadas
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/profile')}
                    >
                      <Plus size={14} />
                      Agregar dirección
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <motion.button
                        key={addr.id}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`w-full text-left p-4 rounded-lg border transition-colors ${
                          selectedAddressId === addr.id
                            ? 'border-accent bg-accent/5'
                            : 'border-border hover:border-text-subtle'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium text-text">{addr.fullName}</p>
                            <p className="text-xs text-text-subtle mt-0.5">
                              {addr.addressLine1}
                              {addr.addressLine2 && `, ${addr.addressLine2}`}
                            </p>
                            <p className="text-xs text-text-subtle">
                              {addr.city}, {addr.state} {addr.zipCode}
                            </p>
                            <p className="text-xs text-text-subtle">{addr.phone}</p>
                          </div>
                          {addr.defaultAddress && (
                            <span className="text-[10px] px-2 py-0.5 bg-accent/10 text-accent border border-accent/20 rounded-full">
                              Principal
                            </span>
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              {/* Coupon */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <Tag size={18} className="text-accent" />
                  <h2 className="font-semibold text-text">Cupón de descuento</h2>
                </div>

                {couponApplied ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-400">{couponApplied.code}</p>
                      <p className="text-xs text-text-subtle">
                        Descuento: {formatCurrency(couponApplied.discount)}
                      </p>
                    </div>
                    <button
                      onClick={() => setCouponApplied(null)}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Código de cupón"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1 bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => couponMutation.mutate()}
                      loading={couponMutation.isPending}
                      disabled={!couponCode.trim()}
                    >
                      Aplicar
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Right col — summary */}
            <div className="lg:col-span-2">
              <div className="bg-surface border border-border rounded-xl p-6 sticky top-24">
                <h2 className="font-semibold text-text mb-5">Resumen del pedido</h2>

                <div className="space-y-3 mb-5 max-h-60 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-12 h-12 rounded-lg bg-bg border border-border overflow-hidden shrink-0">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-text truncate">{item.productName}</p>
                        <p className="text-xs text-text-subtle">x{item.quantity}</p>
                      </div>
                      <span className="text-xs text-text shrink-0">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-subtle">Subtotal</span>
                    <span className="text-text">{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-400">Descuento</span>
                      <span className="text-green-400">-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                    <span className="text-text">Total</span>
                    <span className="text-text">{formatCurrency(total)}</span>
                  </div>
                </div>

                <Button
                  fullWidth
                  className="mt-5"
                  disabled={!selectedAddressId}
                  loading={orderMutation.isPending}
                  onClick={() => orderMutation.mutate()}
                >
                  Confirmar pedido
                  <ChevronRight size={18} />
                </Button>

                {!selectedAddressId && (
                  <p className="text-xs text-center text-text-subtle mt-2">
                    Selecciona una dirección para continuar
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
