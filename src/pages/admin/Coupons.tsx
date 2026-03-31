import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminCouponsApi } from '../../api/admin'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'
import { useToast } from '../../components/ui/Toast'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import type { CouponResponse } from '../../types'

const schema = z.object({
  code: z.string().min(3).toUpperCase(),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.coerce.number().positive(),
  minOrderAmount: z.coerce.number().optional(),
  expiresAt: z.string().optional(),
  usageLimit: z.coerce.number().int().optional(),
  active: z.boolean().default(true),
})

type FormData = z.infer<typeof schema>

function CouponModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: CouponResponse | null
}) {
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: editing
      ? {
          code: editing.code,
          discountType: editing.discountType,
          discountValue: editing.discountValue,
          minOrderAmount: editing.minOrderAmount ?? undefined,
          expiresAt: editing.expiresAt ? editing.expiresAt.slice(0, 10) : undefined,
          usageLimit: editing.usageLimit ?? undefined,
          active: editing.active,
        }
      : { discountType: 'PERCENTAGE', active: true },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      editing ? adminCouponsApi.update(editing.id, data) : adminCouponsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      success(editing ? 'Cupón actualizado' : 'Cupón creado')
      onClose()
    },
    onError: () => error('Error', 'No se pudo guardar el cupón'),
  })

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar cupón' : 'Nuevo cupón'}>
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Input
          label="Código"
          placeholder="DESCUENTO20"
          error={errors.code?.message}
          {...register('code')}
        />
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            Tipo de descuento
          </label>
          <select
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent"
            {...register('discountType')}
          >
            <option value="PERCENTAGE">Porcentaje (%)</option>
            <option value="FIXED">Fijo ($)</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Valor"
            type="number"
            step="0.01"
            error={errors.discountValue?.message}
            {...register('discountValue')}
          />
          <Input
            label="Pedido mínimo"
            type="number"
            step="0.01"
            placeholder="Sin mínimo"
            {...register('minOrderAmount')}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Fecha expiración"
            type="date"
            {...register('expiresAt')}
          />
          <Input
            label="Límite de usos"
            type="number"
            placeholder="Sin límite"
            {...register('usageLimit')}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-text-subtle">
          <input type="checkbox" {...register('active')} className="accent-accent" />
          Cupón activo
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

export default function AdminCoupons() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CouponResponse | null>(null)
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: adminCouponsApi.getAll,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminCouponsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      success('Cupón eliminado')
    },
    onError: () => error('Error', 'No se pudo eliminar'),
  })

  return (
    <div className="flex min-h-screen bg-bg">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-text">Cupones</h1>
              <p className="text-sm text-text-subtle mt-1">{coupons?.length ?? 0} cupones</p>
            </div>
            <Button
              onClick={() => {
                setEditing(null)
                setModalOpen(true)
              }}
            >
              <Plus size={16} />
              Nuevo cupón
            </Button>
          </div>

          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase">Código</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden sm:table-cell">Descuento</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden md:table-cell">Usos</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden md:table-cell">Vence</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden sm:table-cell">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[1, 2, 3, 4, 5, 6].map((j) => (
                          <td key={j} className="px-4 py-4">
                            <div className="h-4 bg-bg rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  : coupons?.map((coupon) => (
                      <tr key={coupon.id} className="hover:bg-white/2 transition-colors">
                        <td className="px-4 py-4">
                          <span className="font-mono text-accent font-medium">{coupon.code}</span>
                        </td>
                        <td className="px-4 py-4 text-text hidden sm:table-cell">
                          {coupon.discountType === 'PERCENTAGE'
                            ? `${coupon.discountValue}%`
                            : formatCurrency(coupon.discountValue)}
                          {coupon.minOrderAmount && (
                            <p className="text-xs text-text-subtle">
                              Mín. {formatCurrency(coupon.minOrderAmount)}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-text-subtle hidden md:table-cell">
                          {coupon.usageCount}
                          {coupon.usageLimit && ` / ${coupon.usageLimit}`}
                        </td>
                        <td className="px-4 py-4 text-text-subtle text-xs hidden md:table-cell">
                          {coupon.expiresAt ? formatDate(coupon.expiresAt) : '—'}
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <Badge variant={coupon.active ? 'success' : 'default'}>
                            {coupon.active ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1 justify-end">
                            <button
                              onClick={() => {
                                setEditing(coupon)
                                setModalOpen(true)
                              }}
                              className="p-1.5 text-text-subtle hover:text-text transition-colors"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => deleteMutation.mutate(coupon.id)}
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
        </div>
      </main>

      <CouponModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
      />
    </div>
  )
}
