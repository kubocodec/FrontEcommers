// ── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  user: UserResponse
}

export interface UserResponse {
  id: number
  name: string
  email: string
  role: 'ADMIN' | 'CLIENT'
  active: boolean
  createdAt: string
}

// ── Category ─────────────────────────────────────────────────────────────────

export interface CategoryResponse {
  id: number
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  active: boolean
}

// ── Product ───────────────────────────────────────────────────────────────────

export interface ProductResponse {
  id: number
  name: string
  slug: string
  description: string | null
  price: number
  stock: number
  imageUrls: string[]
  category: CategoryResponse | null
  active: boolean
  createdAt: string
  averageRating: number
  reviewCount: number
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export interface CartItemResponse {
  id: number
  productId: number
  productName: string
  productSlug: string
  productImage: string | null
  unitPrice: number
  quantity: number
  subtotal: number
}

export interface CartResponse {
  id: number
  items: CartItemResponse[]
  totalItems: number
  totalAmount: number
}

// ── Order ─────────────────────────────────────────────────────────────────────

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

export interface OrderItemResponse {
  id: number
  productId: number
  productName: string
  productSlug: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface OrderResponse {
  id: number
  userId: number
  userEmail: string
  items: OrderItemResponse[]
  status: OrderStatus
  subtotal: number
  discountAmount: number
  total: number
  couponCode: string | null
  shippingFullName: string | null
  shippingPhone: string | null
  shippingAddressLine1: string | null
  shippingAddressLine2: string | null
  shippingCity: string | null
  shippingState: string | null
  shippingZipCode: string | null
  shippingCountry: string | null
  payment: PaymentResponse | null
  createdAt: string
}

// ── Payment ───────────────────────────────────────────────────────────────────

export type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REFUNDED' | 'CANCELLED'
export type PaymentProvider = 'STRIPE' | 'PAYPAL' | 'BANK_TRANSFER' | 'CASH' | 'OTHER'

export interface PaymentResponse {
  id: number
  orderId: number
  provider: PaymentProvider
  status: PaymentStatus
  externalTransactionId: string | null
  amount: number
  currency: string
  paidAt: string | null
  notes: string | null
  createdAt: string
}

// ── Coupon ────────────────────────────────────────────────────────────────────

export interface ValidateCouponResponse {
  valid: boolean
  message: string
  discountAmount: number
  finalAmount: number
}

export interface CouponResponse {
  id: number
  code: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  minOrderAmount: number | null
  expiresAt: string | null
  active: boolean
  usageLimit: number | null
  usageCount: number
}

// ── Reviews ───────────────────────────────────────────────────────────────────

export interface ProductReviewResponse {
  id: number
  productId: number
  userId: number
  userName: string
  rating: number
  title: string | null
  comment: string | null
  verified: boolean
  active: boolean
  createdAt: string
}

// ── Address ───────────────────────────────────────────────────────────────────

export interface UserAddressResponse {
  id: number
  fullName: string
  phone: string
  addressLine1: string
  addressLine2: string | null
  city: string
  state: string
  zipCode: string
  country: string
  defaultAddress: boolean
}

// ── Wishlist ──────────────────────────────────────────────────────────────────

export interface WishlistItemResponse {
  id: number
  productId: number
  productName: string
  productSlug: string
  productPrice: number
  productImage: string | null
  productAvailable: boolean
  addedAt: string
}

export interface WishlistResponse {
  id: number
  items: WishlistItemResponse[]
  totalItems: number
}

// ── Stock ─────────────────────────────────────────────────────────────────────

export interface StockMovementResponse {
  id: number
  productId: number
  productName: string
  type: 'SALE' | 'SALE_CANCELLED' | 'MANUAL_IN' | 'MANUAL_OUT'
  quantity: number
  previousStock: number
  newStock: number
  reason: string | null
  orderId: number | null
  createdBy: string
  createdAt: string
}

// ── Error ─────────────────────────────────────────────────────────────────────

export interface ErrorResponse {
  status: number
  message: string
  errors: string[] | null
  timestamp: string
}
