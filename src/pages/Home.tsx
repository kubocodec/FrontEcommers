import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { ArrowRight, Sparkles, Shield, Zap } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { productsApi } from '../api/products'
import { categoriesApi } from '../api/categories'
import PageTransition from '../components/layout/PageTransition'
import ProductCard from '../components/product/ProductCard'
import { Skeleton } from '../components/ui/Skeleton'

// ── Hero ──────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-bg via-bg to-accent/5" />
      <div className="absolute top-1/4 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-medium mb-8">
            <Sparkles size={12} />
            Colección exclusiva 2025
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
          className="text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tight leading-none mb-6"
        >
          <span className="text-gradient">Diseñado</span>
          <br />
          <span className="text-text">para</span>{' '}
          <span className="text-accent">durar.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="text-lg text-text-subtle max-w-xl mx-auto mb-10"
        >
          Productos premium seleccionados con obsesión por los detalles. Calidad que se percibe
          desde el primer contacto.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/catalog"
            className="flex items-center gap-2 px-8 py-4 bg-accent text-white rounded-xl font-medium hover:bg-accent/90 transition-colors glow-accent"
          >
            Explorar catálogo
            <ArrowRight size={18} />
          </Link>
          <Link
            to="/register"
            className="px-8 py-4 border border-border text-text rounded-xl font-medium hover:border-text-subtle transition-colors"
          >
            Crear cuenta
          </Link>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-text-subtle uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-0.5 h-8 bg-gradient-to-b from-text-subtle to-transparent"
        />
      </motion.div>
    </section>
  )
}

// ── Features ──────────────────────────────────────────────────────────────────

const features = [
  {
    icon: <Shield size={24} className="text-accent" />,
    title: 'Calidad garantizada',
    desc: 'Cada producto pasa por rigurosos controles de calidad antes de llegar a ti.',
  },
  {
    icon: <Zap size={24} className="text-accent" />,
    title: 'Envío rápido',
    desc: 'Procesamos y despachamos tu pedido en menos de 24 horas hábiles.',
  },
  {
    icon: <Sparkles size={24} className="text-accent" />,
    title: 'Exclusividad',
    desc: 'Selección curada de productos que no encontrarás en otro lugar.',
  },
]

function Features() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="bg-surface border border-border rounded-xl p-6 glow-white"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
              {f.icon}
            </div>
            <h3 className="text-base font-semibold text-text mb-2">{f.title}</h3>
            <p className="text-sm text-text-subtle leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ── Categories ────────────────────────────────────────────────────────────────

function Categories() {
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  })

  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  if (!categories?.length) return null

  return (
    <section ref={ref} className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl font-bold text-text mb-3">Categorías</h2>
        <p className="text-text-subtle">Encuentra exactamente lo que buscas</p>
      </motion.div>

      <div className="flex flex-wrap justify-center gap-3">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <Link
              to={`/catalog?category=${cat.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface border border-border rounded-full text-sm text-text-subtle hover:text-text hover:border-text-subtle transition-all duration-200 card-hover"
            >
              {cat.imageUrl && (
                <img src={cat.imageUrl} alt="" className="w-5 h-5 rounded-full object-cover" />
              )}
              {cat.name}
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ── Featured Products ─────────────────────────────────────────────────────────

function FeaturedProducts() {
  const { data, isLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productsApi.getAll({ size: 8, sort: 'createdAt,desc' }),
  })

  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section ref={ref} className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="flex items-end justify-between mb-10"
      >
        <div>
          <h2 className="text-3xl font-bold text-text mb-2">Nuevos productos</h2>
          <p className="text-text-subtle">Lo último en nuestra tienda</p>
        </div>
        <Link
          to="/catalog"
          className="hidden sm:flex items-center gap-2 text-sm text-accent hover:text-accent/80 transition-colors"
        >
          Ver todos <ArrowRight size={16} />
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-surface border border-border rounded-xl overflow-hidden">
                <Skeleton className="aspect-square w-full rounded-none" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ))
          : data?.content.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
      </div>

      <div className="text-center mt-10 sm:hidden">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-sm text-accent"
        >
          Ver todos los productos <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <Features />
      <Categories />
      <FeaturedProducts />
    </PageTransition>
  )
}
