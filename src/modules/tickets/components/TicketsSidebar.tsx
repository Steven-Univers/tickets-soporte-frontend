import type { LucideIcon } from 'lucide-react'
import {
  BookUser,
  ChartNoAxesCombined,
  ClipboardList,
  FileBarChart2,
  Home,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ShoppingCart,
  Ticket,
  UserCog,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import logo from '@/assets/Woox-Logo.png'

type SidebarItem = {
  title: string
  icon: LucideIcon
  to?: string
}

const MENU: SidebarItem[] = [
  { title: 'Home', icon: Home, to: '/' },
  { title: 'Dashboard', icon: ChartNoAxesCombined },
  { title: 'Reportes', icon: FileBarChart2 },
  { title: 'Productos', icon: Package },
  { title: 'Clientes', icon: BookUser },
  { title: 'Ventas', icon: ShoppingCart },
  { title: 'Inventario', icon: ClipboardList },
  { title: 'Configuración Usuario', icon: UserCog },
  { title: 'Gestión de tickets', icon: Ticket, to: '/gestion' },
]

function displayTitle(title: string) {
  return title.length > 15 ? `${title.slice(0, 15)}...` : title
}

type TicketsSidebarProps = {
  collapsed: boolean
  onToggle: () => void
}

export function TicketsSidebar({ collapsed, onToggle }: TicketsSidebarProps) {
  return (
    <aside
      className={`flex h-screen flex-col bg-amber-500 shadow-xl transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div
        className={`flex h-16 items-center border-b border-orange-300 transition-all duration-300 ${
          collapsed ? 'justify-between gap-1.5 px-2' : 'justify-between px-5'
        }`}
      >
        {collapsed ? (
          <img src={logo} alt="WooX" className="h-8 w-auto object-contain" />
        ) : (
          <img src={logo} alt="WooX" className="h-10 w-auto object-contain" />
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          className="shrink-0 rounded-lg p-1 text-white transition-colors hover:bg-orange-400"
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {MENU.map((item) => {
          const Icon = item.icon
          const className = (active: boolean) =>
            `flex w-full items-center gap-3 rounded-lg px-4 py-3 text-white transition-all duration-200 ${
              active ? 'bg-orange-600' : 'hover:bg-orange-400'
            }`

          if (!item.to) {
            return (
              <button
                key={item.title}
                type="button"
                title={item.title}
                className={className(false)}
              >
                <Icon size={22} className="shrink-0" />
                {!collapsed ? (
                  <span className="font-medium whitespace-nowrap">
                    {displayTitle(item.title)}
                  </span>
                ) : null}
              </button>
            )
          }

          return (
            <NavLink
              key={item.title}
              to={item.to}
              end={item.to === '/'}
              title={item.title}
              className={({ isActive }) => className(isActive)}
            >
              <Icon size={22} className="shrink-0" />
              {!collapsed ? (
                <span className="font-medium whitespace-nowrap">
                  {displayTitle(item.title)}
                </span>
              ) : null}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-orange-300 p-4">
        {!collapsed ? (
          <p className="text-center text-xs text-orange-100">
            Tickets de soporte v1.0.0
          </p>
        ) : null}
      </div>
    </aside>
  )
}
