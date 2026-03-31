import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Star, Heart } from 'lucide-react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { cartApi } from '../../api/cart'
import { wishlistApi } from '../../api/wishlist'
import { formatCurrency } from '../../utils/formatCurrency'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import { useToast } from '../ui/Toast'
import type { ProductResponse } from '../../types'

interface ProductCardProps {
  product: ProductResponse
}

export default function ProductCard({ product }: ProductCardProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const openCart = useCartStore((s) => s.open)
  const { success, error } = useToast()
  const queryClient = useQueryClient()
  const [imgError, setImgError] = useState(false)

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistApi.get,
    enabled: isAuthenticated,
  })

  const isWishlisted = wishlist?.items.some((i) => i.productId === product.id) ?? false

  const addToCartMutation = useMutation({
    mutationFn: () => cartApi.addItem(product.id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      success('Agregado al carrito', product.name)
      openCart()
    },
    onError: () => error('Error', 'No se pudo agregar al carrito'),
  })

  const wishlistMutation = useMutation({
    mutationFn: () =>
      isWishlisted ? wishlistApi.remove(product.id) : wishlistApi.add(product.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  })

  const image =
    !imgError && product.imageUrls.length > 0 ? product.imageUrls[0] : null

  return (
    <div className="group relative bg-surface border border-border rounded-xl overflow-hidden card-hover">
      {/* Image */}
      <Link to={`/products/${product.slug}`} className="block aspect-square overflow-hidden bg-bg">
        {image ? (
          <img
            src={image}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-border">
            <ShoppingCart size={40} />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.stock === 0 && (
            <span className="px-2 py-0.5 bg-bg/80 border border-border rounded text-xs text-text-subtle">
              Agotado
            </span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="px-2 py-0.5 bg-yellow-900/50 border border-yellow-900/50 rounded text-xs text-yellow-400">
              Últimas {product.stock}
            </span>
          )}
        </div>

        {/* Wishlist */}
        {isAuthenticated && (
          <button
            onClick={(e) => {
              e.preventDefault()
              wishlistMutation.mutate()
            }}
            className="absolute top-3 right-3 w-8 h-8 bg-bg/80 border border-border rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <Heart
              size={15}
              className={isWishlisted ? 'fill-accent text-accent' : 'text-text-subtle'}
            />
          </button>
        )}
      </Link>

      {/* Info */}
      <div className="p-4">
        {product.category && (
          <p className="text-xs text-text-subtle mb-1">{product.category.name}</p>
        )}
        <Link to={`/products/${product.slug}`}>
          <h3 className="text-sm font-medium text-text leading-snug line-clamp-2 hover:text-accent transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-text-subtle">
              {product.averageRating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className="text-base font-semibold text-text">
            {formatCurrency(product.price)}
          </span>

          <motion.button
            whileTap={{ scale: 0.95 }}
            disabled={product.stock === 0 || addToCartMutation.isPending || !isAuthenticated}
            onClick={() => addToCartMutation.mutate()}
            title={!isAuthenticated ? 'Inicia sesión para comprar' : undefined}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 border border-accent/20 text-accent text-xs font-medium rounded-lg hover:bg-accent hover:text-white transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none"
          >
            <ShoppingCart size={14} />
            {addToCartMutation.isPending ? '...' : 'Agregar'}
          </motion.button>
        </div>
      </div>
    </div>
  )
}
