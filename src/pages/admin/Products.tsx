import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Pencil, Trash2, Search, Upload } from 'lucide-react'
import { adminProductsApi } from '../../api/admin'
import { categoriesApi } from '../../api/categories'
import { formatCurrency } from '../../utils/formatCurrency'
import { useToast } from '../../components/ui/Toast'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import type { ProductResponse } from '../../types'

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  categoryId: z.coerce.number().optional(),
  active: z.boolean().default(true),
})

type ProductFormData = z.infer<typeof productSchema>

function ProductFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: ProductResponse | null
}) {
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  })

  const { register, handleSubmit, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: editing
      ? {
          name: editing.name,
          description: editing.description ?? '',
          price: editing.price,
          stock: editing.stock,
          categoryId: editing.category?.id,
          active: editing.active,
        }
      : { active: true },
  })

  const mutation = useMutation({
    mutationFn: (data: ProductFormData) =>
      editing
        ? adminProductsApi.update(editing.id, data)
        : adminProductsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      success(editing ? 'Producto actualizado' : 'Producto creado')
      onClose()
    },
    onError: () => error('Error', 'No se pudo guardar el producto'),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Editar producto' : 'Nuevo producto'}
      size="lg"
    >
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Input label="Nombre" error={errors.name?.message} {...register('name')} />
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            Descripción
          </label>
          <textarea
            rows={3}
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent resize-none"
            {...register('description')}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Precio"
            type="number"
            step="0.01"
            error={errors.price?.message}
            {...register('price')}
          />
          <Input
            label="Stock"
            type="number"
            error={errors.stock?.message}
            {...register('stock')}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            Categoría
          </label>
          <select
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent"
            {...register('categoryId')}
          >
            <option value="">Sin categoría</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-text-subtle">
          <input type="checkbox" {...register('active')} className="accent-accent" />
          Producto activo
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Actualizar' : 'Crear'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminProducts() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ProductResponse | null>(null)
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page, search],
    queryFn: () => adminProductsApi.getAll(page, search || undefined),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminProductsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      success('Producto eliminado')
    },
    onError: () => error('Error', 'No se pudo eliminar'),
  })

  const uploadMutation = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) =>
      adminProductsApi.uploadImage(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      success('Imagen subida')
    },
    onError: () => error('Error', 'No se pudo subir la imagen'),
  })

  return (
    <div className="flex min-h-screen bg-bg">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-text">Productos</h1>
              <p className="text-sm text-text-subtle mt-1">
                {data?.totalElements ?? 0} productos en total
              </p>
            </div>
            <Button
              onClick={() => {
                setEditing(null)
                setModalOpen(true)
              }}
            >
              <Plus size={16} />
              Nuevo producto
            </Button>
          </div>

          {/* Search */}
          <div className="mb-5">
            <Input
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
              leftIcon={<Search size={16} />}
            />
          </div>

          {/* Table */}
          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase">
                    Producto
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden md:table-cell">
                    Categoría
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase">
                    Precio
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden sm:table-cell">
                    Stock
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden sm:table-cell">
                    Estado
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i}>
                        {[1, 2, 3, 4, 5, 6].map((j) => (
                          <td key={j} className="px-4 py-4">
                            <div className="h-4 bg-bg rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  : data?.content.map((product) => (
                      <tr key={product.id} className="hover:bg-white/2 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-bg border border-border overflow-hidden shrink-0">
                              {product.imageUrls[0] && (
                                <img
                                  src={product.imageUrls[0]}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-text line-clamp-1">{product.name}</p>
                              <p className="text-xs text-text-subtle">{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-text-subtle hidden md:table-cell">
                          {product.category?.name ?? '—'}
                        </td>
                        <td className="px-4 py-4 font-medium text-text">
                          {formatCurrency(product.price)}
                        </td>
                        <td className="px-4 py-4 text-text hidden sm:table-cell">
                          {product.stock}
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <Badge variant={product.active ? 'success' : 'default'}>
                            {product.active ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1 justify-end">
                            <label
                              title="Subir imagen"
                              className="p-1.5 text-text-subtle hover:text-accent transition-colors cursor-pointer"
                            >
                              <Upload size={15} />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) uploadMutation.mutate({ id: product.id, file })
                                }}
                              />
                            </label>
                            <button
                              onClick={() => {
                                setEditing(product)
                                setModalOpen(true)
                              }}
                              className="p-1.5 text-text-subtle hover:text-text transition-colors"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => deleteMutation.mutate(product.id)}
                              className="p-1.5 text-text-subtle hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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

      <ProductFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
      />
    </div>
  )
}
