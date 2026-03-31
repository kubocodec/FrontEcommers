import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { useToast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import PageTransition from '../components/layout/PageTransition'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
})

type FormData = z.infer<typeof schema>

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const setAuth = useAuthStore((s) => s.setAuth)
  const { success, error } = useToast()

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => authApi.login(data.email, data.password),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken)
      success('Bienvenido', data.user.name)
      navigate(from, { replace: true })
    },
    onError: () => error('Error', 'Credenciales incorrectas'),
  })

  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-block text-2xl font-bold mb-6">
              <span className="text-gradient">LUXE</span>
              <span className="text-accent">.</span>
            </Link>
            <h1 className="text-2xl font-bold text-text">Iniciar sesión</h1>
            <p className="text-sm text-text-subtle mt-2">
              ¿No tienes cuenta?{' '}
              <Link to="/register" className="text-accent hover:underline">
                Regístrate
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" fullWidth loading={mutation.isPending} className="mt-2">
              Entrar
            </Button>
          </form>
        </motion.div>
      </div>
    </PageTransition>
  )
}
