import { Suspense, lazy, useState } from 'react'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Brand, ErrorBoundary } from '../components/UI'
import FarmSceneFallback from '../animations/FarmSceneFallback'
import LoadingSpinner from '../components/LoadingSpinner'
const FarmScene = lazy(() => import('../animations/FarmScene'))

function returnPath(path, admin, home) {
  if (typeof path !== 'string' || !/^\/(?![\\/])/.test(path)) return home
  const route = path.split('?')[0]
  if (/^\/admin(\/|$)/.test(route) !== admin || ['/login', '/register', '/forgot-password', '/reset-password'].includes(route)) return home
  return path
}

export default function AuthLayout() {
  const { user, home, admin, checking } = useAuth()
  const { state, pathname } = useLocation()
  const [destination, setDestination] = useState(null)
  if (checking)
    return (
      <div className="centered">
        <LoadingSpinner />
      </div>
    )
  if (user && pathname !== '/reset-password') {
    const to = returnPath(destination || state?.from, admin, home)
    return (
      <Navigate
        to={to}
        replace
        state={to === '/subscriptions' && state?.plan ? { plan: state.plan } : null}
      />
    )
  }
  return (
    <main className="auth-layout">
      <section className="farm-panel">
        <ErrorBoundary fallback={<FarmSceneFallback />}>
          <Suspense fallback={<FarmSceneFallback />}>
            <FarmScene />
          </Suspense>
        </ErrorBoundary>
        <div className="farm-copy">
          <h2>
            Goodness begins
            <br />
            at the farm.
          </h2>
          <p>Fresh dairy, delivered with love.</p>
        </div>
      </section>
      <section className="auth-side">
        <div>
          <Brand />
          <Outlet context={setDestination} />
        </div>
      </section>
    </main>
  )
}
