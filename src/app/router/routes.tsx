import { lazy, type ComponentType } from 'react'
import { Navigate, type RouteObject } from 'react-router-dom'
import {
  RequireAdmin,
  RequireAuth,
  RequireMisTickets,
  RequireStaff,
  RequireUsuario,
} from '@/modules/auth'

function lazyNamed<TModule extends Record<string, unknown>>(
  loader: () => Promise<TModule>,
  exportName: keyof TModule,
) {
  return lazy(async () => {
    const module = await loader()
    return { default: module[exportName] as ComponentType }
  })
}

const AppShell = lazyNamed(() => import('@/layouts/AppShell'), 'AppShell')
const ReportTicketPage = lazyNamed(
  () => import('@/modules/form/page/ReportTicketPage'),
  'ReportTicketPage',
)
const LoginPage = lazyNamed(
  () => import('@/modules/auth/page/LoginPage'),
  'LoginPage',
)
const EncuestaPage = lazyNamed(
  () => import('@/modules/tickets/page/EncuestaPage'),
  'EncuestaPage',
)
const HomeDashboardPage = lazyNamed(
  () => import('@/modules/tickets/page/HomeDashboardPage'),
  'HomeDashboardPage',
)
const ManageTicketsPage = lazyNamed(
  () => import('@/modules/tickets/page/ManageTicketsPage'),
  'ManageTicketsPage',
)
const ReportarTicketUsuarioPage = lazyNamed(
  () => import('./ReportarTicketUsuarioRoute'),
  'ReportarTicketUsuarioRoute',
)
const MisTicketsPage = lazyNamed(
  () => import('./MisTicketsRoute'),
  'MisTicketsRoute',
)
const MyTicketDetailPage = lazyNamed(
  () => import('./MyTicketDetailRoute'),
  'MyTicketDetailRoute',
)
const TicketDetailPage = lazyNamed(
  () => import('@/modules/tickets/page/TicketDetailPage'),
  'TicketDetailPage',
)
const TicketBitacoraPage = lazyNamed(
  () => import('@/modules/tickets/page/TicketBitacoraPage'),
  'TicketBitacoraPage',
)
const TicketBitacoraReviewPage = lazyNamed(
  () => import('@/modules/tickets/page/TicketBitacoraReviewPage'),
  'TicketBitacoraReviewPage',
)
const RetroalimentacionPage = lazyNamed(
  () => import('@/modules/tickets/page/RetroalimentacionPage'),
  'RetroalimentacionPage',
)
const RetroBitacoraPage = lazyNamed(
  () => import('@/modules/tickets/page/RetroBitacoraPage'),
  'RetroBitacoraPage',
)
const ConfiguracionPage = lazyNamed(
  () => import('./ConfiguracionUsuarioRoute'),
  'ConfiguracionUsuarioRoute',
)
const ManageUsersPage = lazyNamed(
  () => import('@/modules/users/page/ManageUsersPage'),
  'ManageUsersPage',
)
/**
 * Definición central de rutas de la app.
 * Cada vista se carga solo cuando se entra a ella.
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
        path: 'encuesta/:token',
        element: <EncuestaPage />,
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              {
                element: <RequireUsuario />,
                children: [
                  {
                    path: 'reportar',
                    element: <ReportarTicketUsuarioPage />,
                    handle: { title: 'Ticket de Soporte' },
                  },
                ],
              },
              {
                element: <RequireMisTickets />,
                children: [
                  {
                    path: 'mis-tickets',
                    element: <MisTicketsPage />,
                    handle: { title: 'Mis tickets' },
                  },
                  {
                    path: 'mis-tickets/:ticketId',
                    element: <MyTicketDetailPage />,
                    handle: {
                      title: (ticketName?: string) =>
                        ticketName
                          ? `Detalle de ticket ${ticketName}`
                          : 'Detalle de ticket',
                    },
                  },
                ],
              },
              {
                element: <RequireStaff />,
                children: [
                  {
                    path: 'inicio',
                    element: <HomeDashboardPage />,
                    handle: { title: 'Home' },
                  },
                  {
                    path: 'gestion',
                    element: <ManageTicketsPage />,
                    handle: { title: 'Gestion de Tickets' },
                  },
                  {
                    path: 'gestion/:ticketId',
                    element: <TicketDetailPage />,
                    handle: {
                      title: (ticketName?: string) =>
                        ticketName
                          ? `Detalle de ticket ${ticketName}`
                          : 'Detalle de ticket',
                    },
                  },
                  {
                    path: 'gestion/:ticketId/bitacora',
                    element: <TicketBitacoraPage />,
                    handle: {
                      title: (
                        ticketName?: string,
                        options?: { editingBitacora?: boolean },
                      ) => {
                        if (options?.editingBitacora) {
                          return ticketName
                            ? `Editar Bitácora del ticket "${ticketName}"`
                            : 'Editar Bitácora'
                        }
                        return ticketName
                          ? `Bitácora del Ticket "${ticketName}"`
                          : 'Bitácora del Ticket'
                      },
                    },
                  },
                  {
                    path: 'gestion/:ticketId/bitacora/revisar',
                    element: <TicketBitacoraReviewPage />,
                    handle: {
                      title: (ticketName?: string) =>
                        ticketName
                          ? `Detalles de Bitácora del ticket "${ticketName}"`
                          : 'Detalles de Bitácora',
                    },
                  },
                  {
                    path: 'retroalimentacion',
                    element: <RetroalimentacionPage />,
                    handle: { title: 'Retroalimentación' },
                  },
                  {
                    path: 'retroalimentacion/:ticketId/bitacora',
                    element: <RetroBitacoraPage />,
                    handle: {
                      title: (ticketName?: string) =>
                        ticketName
                          ? `Bitácora de ${ticketName}`
                          : 'Bitácora',
                    },
                  },
                ],
              },
              {
                path: 'configuracion',
                element: <ConfiguracionPage />,
                handle: { title: 'Configuración de usuario' },
              },
              {
                element: <RequireAdmin />,
                children: [
                  {
                    path: 'usuarios',
                    element: <ManageUsersPage />,
                    handle: { title: 'Gestion de Usuarios' },
                  },
                  {
                    path: 'usuarios/nuevo',
                    element: <Navigate to="/usuarios" replace />,
                  },
                ],
              },
            ],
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
