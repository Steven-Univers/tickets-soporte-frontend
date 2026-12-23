import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  ClipboardList,
  Home,
  LogOut,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Ticket,
  Users,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import logo from '@/assets/Woox-Logo.svg'
import logoMark from '@/assets/logo_W.svg'
import {
  canAccessMisTickets,
  canAccessStaffViews,
  canAccessTicketForm,
  useAuthSession,
} from '@/modules/auth'

type SidebarItem = {
  title: string
  icon: LucideIcon
  to?: string
  onClick?: () => void
}

function displayTitle(title: string) {
  return title.length > 15 ? `${title.slice(0, 15)}...` : title
}

const itemClass = (active: boolean, collapsed: boolean) =>
  collapsed
    ? `mx-auto flex h-11 w-11 items-center justify-center rounded-xl text-white transition-all duration-200 ${
        active ? 'bg-orange-600' : 'hover:bg-orange-400'
      }`
    : `flex w-full items-center gap-3 rounded-lg px-4 py-3 text-white transition-all duration-200 ${
        active ? 'bg-orange-600' : 'hover:bg-orange-400'
      }`

function SidebarEntry({
  item,
  collapsed,
}: {
  item: SidebarItem
  collapsed: boolean
}) {
  const Icon = item.icon
  const content = (
    <>
      <Icon size={22} className="shrink-0" />
      {!collapsed ? (
        <span className="font-medium whitespace-nowrap">{displayTitle(item.title)}</span>
      ) : null}
    </>
  )

  if (item.to) {
    return (
      <NavLink
        to={item.to}
        end={item.to === '/' || item.to === '/inicio'}
        title={item.title}
        className={({ isActive }) => itemClass(isActive, collapsed)}
      >
        {content}
      </NavLink>
    )
  }

  return (
    <button
      type="button"
      title={item.title}
      onClick={item.onClick}
      className={itemClass(false, collapsed)}
    >
      {content}
    </button>
  )
}

export function Sidebar() {
  const navigate = useNavigate()
  const { logout, session } = useAuthSession()
  const [collapsed, setCollapsed] = useState(false)
  const rol = session?.usuario.rol
  const isAdmin = rol === 'admin'

  const mainItems: SidebarItem[] = [
    ...(rol && canAccessStaffViews(rol)
      ? [{ title: 'Home', icon: Home, to: '/inicio' } satisfies SidebarItem]
      : []),
    ...(rol && canAccessTicketForm(rol)
      ? [{ title: 'Nuevo ticket', icon: Ticket, to: '/reportar' } satisfies SidebarItem]
      : []),
    ...(rol && canAccessMisTickets(rol)
      ? [{ title: 'Mis tickets', icon: ClipboardList, to: '/mis-tickets' } satisfies SidebarItem]
      : []),
    ...(rol && canAccessStaffViews(rol)
      ? [
          { title: 'Gestión de Tickets', icon: Ticket, to: '/gestion' } satisfies SidebarItem,
          {
            title: 'Retroalimentación',
            icon: MessageSquareText,
            to: '/retroalimentacion',
          } satisfies SidebarItem,
        ]
      : []),
    ...(isAdmin
      ? [{ title: 'Usuarios', icon: Users, to: '/usuarios' } satisfies SidebarItem]
      : []),
  ]

  const bottomItems: SidebarItem[] = [
    { title: 'Configuración', icon: Settings, to: '/configuracion' },
    {
      title: 'Logout',
      icon: LogOut,
      onClick: () => {
        logout()
        void navigate('/login', { replace: true })
      },
    },
  ]

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col overflow-hidden bg-amber-500 shadow-xl transition-[width] duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div
        className={`relative flex h-16 items-center transition-all duration-300 ${
          collapsed ? 'justify-between gap-1.5 px-2' : 'justify-between px-5'
        }`}
      >
        {!collapsed ? (
          <div className="flex h-full items-center">
            <img
              src={logo}
              alt="WooX"
              className="max-h-75 w-auto object-contain"
            />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <img
              src={logoMark}
              alt="Logo W"
              className="h-8 w-auto object-contain"
            />
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((current) => !current)}
          aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          className="relative z-10 shrink-0 rounded-lg p-1 text-white transition-colors hover:bg-orange-400"
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-px bg-orange-200"
        />
      </div>

      <nav
        className={`flex min-h-0 flex-1 flex-col overflow-hidden py-4 ${
          collapsed ? 'items-center gap-3 px-2' : 'space-y-2 px-3'
        }`}
      >
        {mainItems.map((item) => (
          <SidebarEntry key={item.title} item={item} collapsed={collapsed} />
        ))}
        <div className={`mt-auto ${collapsed ? 'flex flex-col items-center gap-3' : 'space-y-2'}`}>
          {bottomItems.map((item) => (
            <SidebarEntry key={item.title} item={item} collapsed={collapsed} />
          ))}
        </div>
      </nav>

      <div className={`border-t border-orange-300 ${collapsed ? 'h-4' : 'p-4'}`}>
        {!collapsed ? (
          <p className="text-center text-xs text-orange-100">WooX SIA 3 v1.0.0 ©®©</p>
        ) : null}
      </div>
    </aside>
  )
}
