import { Outlet } from 'react-router-dom'
import fondoLogin from '@/assets/FondoLogin.png'

export function StripeBackgroundLayout() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0 bg-right-top bg-no-repeat"
        style={{
          backgroundImage: `url(${fondoLogin})`,
          backgroundSize: 'min(920px, 100%) auto',
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-8 sm:py-10">
        <Outlet />
      </div>
    </div>
  )
}
