import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <span className="text-xl font-bold">
              <span className="text-gradient">Soprint</span>
              <span className="text-accent">.</span>
            </span>
            <p className="mt-3 text-sm text-text-subtle leading-relaxed">
              Experiencia de compra premium con los mejores productos seleccionados.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-subtle mb-4">
              Navegación
            </p>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Inicio' },
                { to: '/catalog', label: 'Catálogo' },
                { to: '/orders', label: 'Mis pedidos' },
                { to: '/profile', label: 'Mi perfil' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-text-subtle hover:text-text transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-subtle mb-4">
              Soporte
            </p>
            <ul className="space-y-2">
              {['Preguntas frecuentes', 'Política de devoluciones', 'Términos y condiciones'].map(
                (item) => (
                  <li key={item}>
                    <span className="text-sm text-text-subtle">{item}</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-text-subtle">
            © {new Date().getFullYear()} LUXE. Todos los derechos reservados.
          </p>
          <p className="text-xs text-text-subtle">Hecho con precisión.</p>
        </div>
      </div>
    </footer>
  )
}
