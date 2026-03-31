import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { productsApi } from '../api/products'
import { categoriesApi } from '../api/categories'
import PageTransition from '../components/layout/PageTransition'
import ProductCard from '../components/product/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { Input } from '../components/ui/Input'

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const page = Number(searchParams.get('page') ?? 0)
  const search = searchParams.get('search') ?? ''
  const categorySlug = searchParams.get('category') ?? ''
  const minPrice = searchParams.get('minPrice') ?? ''
  const maxPrice = searchParams.get('maxPrice') ?? ''
  const sort = searchParams.get('sort') ?? 'createdAt,desc'

  const [searchInput, setSearchInput] = useState(search)
  const [minInput, setMinInput] = useState(minPrice)
  const [maxInput, setMaxInput] = useState(maxPrice)

  const { data, isLoading } = useQuery({
    queryKey: ['products', page, search, categorySlug, minPrice, maxPrice, sort],
    queryFn: () =>
      productsApi.getAll({
        page,
        size: 16,
        search: search || undefined,
        categorySlug: categorySlug || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort,
      }),
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  })

  const update = (params: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(params).forEach(([k, v]) => {
      if (v) next.set(k, v)
      else next.delete(k)
    })
    next.delete('page')
    setSearchParams(next)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    update({ search: searchInput || undefined })
  }

  const handlePriceFilter = () => {
    update({ minPrice: minInput || undefined, maxPrice: maxInput || undefined })
  }

  const clearFilters = () => {
    setSearchInput('')
    setMinInput('')
    setMaxInput('')
    setSearchParams({})
  }

  const hasFilters = search || categorySlug || minPrice || maxPrice

  const sortOptions = [
    { value: 'createdAt,desc', label: 'Más recientes' },
    { value: 'price,asc', label: 'Menor precio' },
    { value: 'price,desc', label: 'Mayor precio' },
    { value: 'averageRating,desc', label: 'Mejor valorados' },
  ]

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-text mb-2">Catálogo</h1>
            {data && (
              <p className="text-text-subtle text-sm">
                {data.totalElements} productos encontrados
              </p>
            )}
          </div>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Buscar productos..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  leftIcon={<Search size={16} />}
                />
              </div>
              <button
                type="submit"
                className="px-4 bg-accent text-white rounded-lg text-sm hover:bg-accent/90 transition-colors"
              >
                Buscar
              </button>
            </form>

            <div className="flex gap-2">
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value })}
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-accent"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm transition-colors ${
                  filtersOpen || hasFilters
                    ? 'border-accent text-accent bg-accent/10'
                    : 'border-border text-text-subtle hover:border-text-subtle'
                }`}
              >
                <SlidersHorizontal size={16} />
                Filtros
                {hasFilters && (
                  <span className="w-4 h-4 bg-accent rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                    !
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Filter panel */}
          <AnimatePresence>
            {filtersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-surface border border-border rounded-xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {/* Categories */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-subtle mb-3">
                      Categoría
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => update({ category: undefined })}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                          !categorySlug
                            ? 'border-accent bg-accent/10 text-accent'
                            : 'border-border text-text-subtle hover:border-text-subtle'
                        }`}
                      >
                        Todas
                      </button>
                      {categories?.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => update({ category: cat.slug })}
                          className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                            categorySlug === cat.slug
                              ? 'border-accent bg-accent/10 text-accent'
                              : 'border-border text-text-subtle hover:border-text-subtle'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price range */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-subtle mb-3">
                      Precio
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={minInput}
                        onChange={(e) => setMinInput(e.target.value)}
                        className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-accent"
                      />
                      <span className="text-text-subtle">-</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={maxInput}
                        onChange={(e) => setMaxInput(e.target.value)}
                        className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-accent"
                      />
                      <button
                        onClick={handlePriceFilter}
                        className="px-3 py-2 bg-accent text-white rounded-lg text-sm hover:bg-accent/90 transition-colors shrink-0"
                      >
                        OK
                      </button>
                    </div>
                  </div>

                  {/* Clear */}
                  {hasFilters && (
                    <div className="flex items-end">
                      <button
                        onClick={clearFilters}
                        className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors"
                      >
                        <X size={16} />
                        Limpiar filtros
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {isLoading
              ? Array.from({ length: 16 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : data?.content.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>

          {/* Empty state */}
          {!isLoading && data?.content.length === 0 && (
            <div className="text-center py-24">
              <p className="text-text-subtle text-lg mb-4">No se encontraron productos</p>
              <button onClick={clearFilters} className="text-accent text-sm hover:underline">
                Limpiar filtros
              </button>
            </div>
          )}

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-12">
              <button
                disabled={page === 0}
                onClick={() => update({ page: String(page - 1) })}
                className="p-2 border border-border rounded-lg text-text-subtle hover:text-text hover:border-text-subtle transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm text-text-subtle">
                Página {page + 1} de {data.totalPages}
              </span>

              <button
                disabled={data.last}
                onClick={() => update({ page: String(page + 1) })}
                className="p-2 border border-border rounded-lg text-text-subtle hover:text-text hover:border-text-subtle transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
