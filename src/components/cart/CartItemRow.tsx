import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Minus, Plus } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cartApi } from '../../api/cart'
import { formatCurrency } from '../../utils/formatCurrency'
import type { CartItemResponse } from '../../types'

interface CartItemRowProps {
  item: CartItemResponse
}

export default function CartItemRow({ item }: CartItemRowProps) {
  const [qty, setQty] = useState(item.quantity)
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: (quantity: number) => cartApi.updateItem(item.id, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  const removeMutation = useMutation({
    mutationFn: () => cartApi.removeItem(item.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  const handleQty = (delta: number) => {
    const next = qty + delta
    if (next < 1) return
    setQty(next)
    updateMutation.mutate(next)
  }

  return (
    <div className="flex gap-3 py-3 border-b border-border last:border-0">
      {/* Image */}
      <div className="w-16 h-16 rounded-lg bg-bg border border-border overflow-hidden shrink-0">
        {item.productImage ? (
          <img
            src={item.productImage}
            alt={item.productName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-border text-xs">
            Sin img
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <Link
          to={`/products/${item.productSlug}`}
          className="text-sm font-medium text-text hover:text-accent transition-colors line-clamp-2"
        >
          {item.productName}
        </Link>
        <p className="text-xs text-text-subtle mt-0.5">{formatCurrency(item.unitPrice)} c/u</p>

        <div className="flex items-center justify-between mt-2">
          {/* Qty controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleQty(-1)}
              disabled={qty <= 1 || updateMutation.isPending}
              className="w-6 h-6 flex items-center justify-center border border-border rounded text-text-subtle hover:text-text hover:border-text-subtle transition-colors disabled:opacity-40"
            >
              <Minus size={12} />
            </button>
            <span className="w-6 text-center text-sm text-text">{qty}</span>
            <button
              onClick={() => handleQty(1)}
              disabled={updateMutation.isPending}
              className="w-6 h-6 flex items-center justify-center border border-border rounded text-text-subtle hover:text-text hover:border-text-subtle transition-colors disabled:opacity-40"
            >
              <Plus size={12} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-text">{formatCurrency(item.subtotal)}</span>
            <button
              onClick={() => removeMutation.mutate()}
              disabled={removeMutation.isPending}
              className="text-text-subtle hover:text-red-400 transition-colors disabled:opacity-40"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
