import { Navigate, type RouteObject } from 'react-router-dom'
import { LoginPage, RequireAuth } from '@/modules/auth'
import { ReportTicketPage } from '@/modules/form'
import { ManageTicketsPage } from '@/modules/tickets'

/**
 * Definición central de rutas de la app.
 * Agrega aquí nuevas páginas/módulos.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    children: [
      {
        index: true,
        element: <ReportTicketPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'gestion',
            element: <ManageTicketsPage />,
          },
        ],
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]
