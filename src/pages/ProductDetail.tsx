import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingCart,
  Heart,
  Star,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ArrowLeft,
} from 'lucide-react'
import { productsApi } from '../api/products'
import { cartApi } from '../api/cart'
import { wishlistApi } from '../api/wishlist'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDateTime } from '../utils/formatDate'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import { useToast } from '../components/ui/Toast'
import PageTransition from '../components/layout/PageTransition'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { Badge } from '../components/ui/Badge'

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-border'}
        />
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const openCart = useCartStore((s) => s.open)

  const [imageIndex, setImageIndex] = useState(0)
  const [qty, setQty] = useState(1)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [showReviewForm, setShowReviewForm] = useState(false)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.getBySlug(slug!),
    enabled: !!slug,
  })

  const { data: reviewsData } = useQuery({
    queryKey: ['product-reviews', product?.id],
    queryFn: () => productsApi.getReviews(product!.id),
    enabled: !!product?.id,
  })

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistApi.get,
    enabled: isAuthenticated,
  })

  const isWishlisted = wishlist?.items.some((i) => i.productId === product?.id) ?? false

  const addToCartMutation = useMutation({
    mutationFn: () => cartApi.addItem(product!.id, qty),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      success('Agregado al carrito', `${qty}x ${product!.name}`)
      openCart()
    },
    onError: () => error('Error', 'No se pudo agregar al carrito'),
  })

  const wishlistMutation = useMutation({
    mutationFn: () =>
      isWishlisted ? wishlistApi.remove(product!.id) : wishlistApi.add(product!.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  })

  const reviewMutation = useMutation({
    mutationFn: () =>
      productsApi.addReview(product!.id, {
        rating: reviewRating,
        title: reviewTitle || undefined,
        comment: reviewComment || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-reviews', product?.id] })
      queryClient.invalidateQueries({ queryKey: ['product', slug] })
      success('Reseña enviada', 'Gracias por tu opinión')
      setShowReviewForm(false)
      setReviewRating(0)
      setReviewTitle('')
      setReviewComment('')
    },
    onError: () => error('Error', 'No se pudo enviar la reseña'),
  })

  if (isLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </PageTransition>
    )
  }

  if (!product) {
    return (
      <PageTransition>
        <div className="min-h-screen pt-24 flex items-center justify-center">
          <div className="text-center">
            <p className="text-text-subtle mb-4">Producto no encontrado</p>
            <Button onClick={() => navigate('/catalog')} variant="secondary">
              Volver al catálogo
            </Button>
          </div>
        </div>
      </PageTransition>
    )
  }

  const images = product.imageUrls.length > 0 ? product.imageUrls : []

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-text-subtle hover:text-text transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Volver
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
            {/* Image gallery */}
            <div className="space-y-3">
              <div className="relative aspect-square bg-surface border border-border rounded-xl overflow-hidden">
                <AnimatePresence mode="wait">
                  {images.length > 0 ? (
                    <motion.img
                      key={imageIndex}
                      src={images[imageIndex]}
                      alt={product.name}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-border">
                      <ShoppingCart size={80} />
                    </div>
                  )}
                </AnimatePresence>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setImageIndex((i) => (i - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-bg/80 border border-border rounded-full flex items-center justify-center text-text-subtle hover:text-text transition-colors"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={() => setImageIndex((i) => (i + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-bg/80 border border-border rounded-full flex items-center justify-center text-text-subtle hover:text-text transition-colors"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {images.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setImageIndex(i)}
                      className={`shrink-0 w-16 h-16 rounded-lg border overflow-hidden transition-colors ${
                        imageIndex === i ? 'border-accent' : 'border-border'
                      }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="space-y-6">
              {product.category && (
                <Link
                  to={`/catalog?category=${product.category.slug}`}
                  className="text-xs text-accent hover:text-accent/80 transition-colors uppercase tracking-wider"
                >
                  {product.category.name}
                </Link>
              )}

              <div>
                <h1 className="text-3xl font-bold text-text leading-tight">{product.name}</h1>
              </div>

              {product.reviewCount > 0 && (
                <div className="flex items-center gap-3">
                  <StarRating rating={product.averageRating} />
                  <span className="text-sm text-text-subtle">
                    {product.averageRating.toFixed(1)} ({product.reviewCount} reseñas)
                  </span>
                </div>
              )}

              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-text">{formatCurrency(product.price)}</span>
              </div>

              {product.description && (
                <p className="text-sm text-text-subtle leading-relaxed">{product.description}</p>
              )}

              {/* Stock */}
              <div className="flex items-center gap-2">
                {product.stock === 0 ? (
                  <Badge variant="danger">Agotado</Badge>
                ) : product.stock <= 5 ? (
                  <Badge variant="warning">Solo {product.stock} disponibles</Badge>
                ) : (
                  <Badge variant="success">En stock</Badge>
                )}
              </div>

              {/* Quantity + CTA */}
              {product.stock > 0 && isAuthenticated && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 border border-border rounded-lg flex items-center justify-center text-text-subtle hover:text-text hover:border-text-subtle transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-10 text-center text-lg font-medium text-text">{qty}</span>
                    <button
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 border border-border rounded-lg flex items-center justify-center text-text-subtle hover:text-text hover:border-text-subtle transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      fullWidth
                      onClick={() => addToCartMutation.mutate()}
                      loading={addToCartMutation.isPending}
                    >
                      <ShoppingCart size={18} />
                      Agregar al carrito
                    </Button>

                    <button
                      onClick={() => wishlistMutation.mutate()}
                      className="w-12 h-12 border border-border rounded-lg flex items-center justify-center text-text-subtle hover:text-accent hover:border-accent transition-colors shrink-0"
                    >
                      <Heart
                        size={20}
                        className={isWishlisted ? 'fill-accent text-accent' : ''}
                      />
                    </button>
                  </div>
                </div>
              )}

              {!isAuthenticated && (
                <div className="bg-surface border border-border rounded-xl p-4 text-center">
                  <p className="text-sm text-text-subtle mb-3">
                    Inicia sesión para agregar al carrito
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-5 py-2 bg-accent text-white rounded-lg text-sm hover:bg-accent/90 transition-colors"
                  >
                    Iniciar sesión
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Reviews section */}
          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-text">Reseñas</h2>
              {isAuthenticated && !showReviewForm && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowReviewForm(true)}
                >
                  Escribir reseña
                </Button>
              )}
            </div>

            <AnimatePresence>
              {showReviewForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-surface border border-border rounded-xl p-6 mb-8"
                >
                  <h3 className="text-sm font-semibold text-text mb-4">Tu reseña</h3>

                  {/* Star picker */}
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button key={r} onClick={() => setReviewRating(r)}>
                        <Star
                          size={24}
                          className={
                            r <= reviewRating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-border hover:text-yellow-400 transition-colors'
                          }
                        />
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Título (opcional)"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent"
                    />
                    <textarea
                      placeholder="Tu comentario (opcional)"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent resize-none"
                    />
                  </div>

                  <div className="flex gap-3 mt-4">
                    <Button
                      size="sm"
                      onClick={() => reviewMutation.mutate()}
                      loading={reviewMutation.isPending}
                      disabled={reviewRating === 0}
                    >
                      Publicar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {reviewsData?.content.length === 0 && (
              <p className="text-sm text-text-subtle">
                Aún no hay reseñas. ¡Sé el primero en opinar!
              </p>
            )}

            <div className="space-y-4">
              {reviewsData?.content.map((review) => (
                <div
                  key={review.id}
                  className="bg-surface border border-border rounded-xl p-5"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-text">{review.userName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StarRating rating={review.rating} />
                        {review.verified && (
                          <Badge variant="success" className="text-[10px]">
                            Compra verificada
                          </Badge>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-text-subtle">
                      {formatDateTime(review.createdAt)}
                    </span>
                  </div>

                  {review.title && (
                    <p className="text-sm font-medium text-text mt-2">{review.title}</p>
                  )}
                  {review.comment && (
                    <p className="text-sm text-text-subtle mt-1 leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  )
}
