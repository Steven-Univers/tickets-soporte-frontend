import { useMemo } from 'react'
import { CircleCheck, CircleOff, Ticket } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ChartData, ChartOptions } from 'chart.js'
import { DashboardChart } from '../components/DashboardChart'
import { DashboardSkeleton } from '../components/DashboardSkeleton'
import { useDashboardStats } from '../hooks/useOffThreadWork'
import {
  useEnsureTicketsData,
  useManagedTickets,
  useTicketBitacoras,
  useTicketsQuery,
} from '../ticketsQueries'
import { EMPTY_DASHBOARD_STATS, type TipoStat } from '../utils/dashboardStats'

const TIPO_HEX: Record<TipoStat['tipo'], string> = {
  'SIA 1': '#f59e0b',
  'SIA 2': '#f97316',
  Hardware: '#34d399',
  Software: '#22d3ee',
  Otros: '#c084fc',
}

const cardClass =
  'rounded-2xl border border-gray-100 bg-white shadow-[0_8px_24px_rgba(28,25,23,0.05)]'

const chartFont = {
  family: "'DM Sans', ui-sans-serif, system-ui, sans-serif",
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  bubble,
  iconClass,
  hintClass,
}: {
  label: string
  value: number
  hint: string
  icon: LucideIcon
  bubble: string
  iconClass: string
  hintClass: string
}) {
  return (
    <article className={`${cardClass} flex items-center gap-4 px-5 py-4`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${bubble}`}>
        <Icon className={`h-6 w-6 ${iconClass}`} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-semibold tracking-tight text-neutral-900 tabular-nums">
          {value}
        </p>
        <p className={`mt-0.5 truncate text-xs font-medium ${hintClass}`}>{hint}</p>
      </div>
    </article>
  )
}

export function HomeDashboardPage() {
  const ticketsQuery = useTicketsQuery()
  const tickets = useManagedTickets()
  const bitacoras = useTicketBitacoras()
  const { loading, error } = useEnsureTicketsData({
    tickets: true,
    bitacoras: true,
  })
  const statsTask = useDashboardStats(tickets, bitacoras)
  const stats = statsTask.result ?? EMPTY_DASHBOARD_STATS
  const showSkeleton = loading || statsTask.pending
  const showLoadError = Boolean(error) && ticketsQuery.data === undefined && !loading

  const hintResueltos = stats.tecnicoLider
    ? `${stats.tecnicoLider.nombre} resolvió ${stats.tecnicoLider.resueltos}`
    : stats.tecnicos.length > 1
      ? 'Hay un empate en el primer lugar'
      : 'Todavía no hay tickets resueltos'

  const tiposChartData = useMemo<ChartData<'doughnut'>>(
    () => ({
      labels: stats.porTipo.map((item) => item.tipo),
      datasets: [
        {
          data: stats.porTipo.map((item) => item.total),
          backgroundColor: stats.porTipo.map((item) => TIPO_HEX[item.tipo]),
          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    }),
    [stats.porTipo],
  )

  const tiposChartOptions = useMemo<ChartOptions<'doughnut'>>(
    () => ({
      cutout: '62%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const value = typeof context.raw === 'number' ? context.raw : 0
              const pct = stats.total === 0 ? 0 : Math.round((value / stats.total) * 100)
              return ` ${value} (${pct}%)`
            },
          },
        },
      },
    }),
    [stats.total],
  )

  const tecnicosChartData = useMemo<ChartData<'bar'>>(
    () => ({
      labels: stats.tecnicos.map((tecnico) => tecnico.nombre),
      datasets: [
        {
          data: stats.tecnicos.map((tecnico) => tecnico.resueltos),
          backgroundColor: stats.tecnicos.map((tecnico) =>
            stats.tecnicoLider?.nombre === tecnico.nombre ? '#f59e0b' : '#d6d3d1',
          ),
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 28,
        },
      ],
    }),
    [stats.tecnicoLider?.nombre, stats.tecnicos],
  )

  const tecnicosChartOptions = useMemo<ChartOptions<'bar'>>(
    () => ({
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const value = typeof context.raw === 'number' ? context.raw : 0
              return ` ${value} resuelto${value === 1 ? '' : 's'}`
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            precision: 0,
            font: chartFont,
            color: '#a8a29e',
          },
          grid: { color: '#f5f5f4' },
          border: { display: false },
        },
        y: {
          ticks: {
            font: chartFont,
            color: '#57534e',
          },
          grid: { display: false },
          border: { display: false },
        },
      },
    }),
    [],
  )

  const usuariosChartData = useMemo<ChartData<'bar'>>(
    () => ({
      labels: stats.usuarios.map((usuario) => usuario.nombre),
      datasets: [
        {
          data: stats.usuarios.map((usuario) => usuario.total),
          backgroundColor: stats.usuarios.map((usuario) =>
            usuario.total === stats.maxReportes && stats.maxReportes > 0
              ? '#f59e0b'
              : '#fdba74',
          ),
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 36,
        },
      ],
    }),
    [stats.maxReportes, stats.usuarios],
  )

  const usuariosChartOptions = useMemo<ChartOptions<'bar'>>(
    () => ({
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const value = typeof context.raw === 'number' ? context.raw : 0
              return ` ${value} ticket${value === 1 ? '' : 's'}`
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            font: chartFont,
            color: '#57534e',
            maxRotation: 0,
            autoSkip: true,
          },
          grid: { display: false },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0,
            font: chartFont,
            color: '#a8a29e',
          },
          grid: { color: '#f5f5f4' },
          border: { display: false },
        },
      },
    }),
    [],
  )

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="min-h-0 flex-1 overflow-auto bg-[#f6f7f9] px-6 py-5">
        {showLoadError ? (
          <div className="flex min-h-[60vh] items-center justify-center px-6">
            <p className="max-w-xl text-center text-2xl font-medium text-gray-400">
              No se pudo cargar la información. Revisa la conexión.
            </p>
          </div>
        ) : showSkeleton ? (
          <DashboardSkeleton />
        ) : (
        <>
        <section className="grid gap-4 md:grid-cols-3">
          <MetricCard
            label="Tickets abiertos"
            value={stats.abiertos}
            hint="Con estado Abierto"
            icon={Ticket}
            bubble="bg-violet-50"
            iconClass="text-violet-600"
            hintClass="text-violet-600"
          />
          <MetricCard
            label="Tickets resueltos"
            value={stats.resueltos}
            hint={hintResueltos}
            icon={CircleCheck}
            bubble="bg-emerald-50"
            iconClass="text-emerald-600"
            hintClass="text-emerald-600"
          />
          <MetricCard
            label="Tickets cancelados"
            value={stats.cancelados}
            hint="Cancelados sin solución"
            icon={CircleOff}
            bubble="bg-rose-50"
            iconClass="text-rose-500"
            hintClass="text-rose-500"
          />
        </section>

        <section className="mt-4 grid items-stretch gap-4 xl:grid-cols-3">
          <article className={`${cardClass} flex h-full flex-col p-5 xl:col-span-2`}>
            <header className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-neutral-900">Tipos de ticket</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {stats.tiposEmpatados
                    ? 'Se reparten por igual. Ningún tipo destaca.'
                    : stats.porTipo[0]
                      ? `Suelen ser de ${stats.porTipo[0].tipo}.`
                      : 'Todavía no hay tickets.'}
                </p>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                {stats.total} en total
              </span>
            </header>

            {stats.total === 0 ? (
              <p className="mt-8 text-sm text-gray-400">Todavía no hay tickets.</p>
            ) : (
              <div className="mt-5 grid flex-1 items-center gap-6 sm:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)]">
                <DashboardChart
                  type="doughnut"
                  data={tiposChartData}
                  options={tiposChartOptions}
                  className="relative mx-auto h-52 w-full max-w-[16rem]"
                />
                <ul className="space-y-3">
                  {stats.porTipo.map((item) => (
                    <li
                      key={item.tipo}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="flex items-center gap-2 text-neutral-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: TIPO_HEX[item.tipo] }}
                        />
                        {item.tipo}
                      </span>
                      <span className="font-medium text-neutral-800 tabular-nums">
                        {item.total}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <article className={`${cardClass} flex h-full flex-col p-5`}>
            <h2 className="text-base font-semibold text-neutral-900">Quién resuelve más</h2>
            <p className="mt-1 text-sm text-gray-500">Tickets con estado Resuelto.</p>

            {stats.tecnicos.length === 0 ? (
              <p className="mt-6 text-sm text-gray-400">Todavía no hay tickets resueltos.</p>
            ) : (
              <DashboardChart
                type="bar"
                data={tecnicosChartData}
                options={tecnicosChartOptions}
                className="mt-4 min-h-64 w-full flex-1"
              />
            )}
          </article>
        </section>

        <section className={`${cardClass} mt-4 overflow-hidden`}>
          <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
            <div>
              <h2 className="text-base font-semibold text-neutral-900">
                Usuarios que más reportan
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {stats.usuariosEnElMaximo > 1
                  ? `${stats.usuariosEnElMaximo} usuarios empatan con ${stats.maxReportes} tickets.`
                  : stats.usuarios[0]
                    ? `${stats.usuarios[0].nombre} es quien más reporta, con ${stats.maxReportes} tickets.`
                    : 'Todavía no hay tickets.'}
              </p>
            </div>
          </header>

          {stats.usuarios.length === 0 ? (
            <p className="px-5 pb-8 text-center text-sm text-gray-400">No hay reportes.</p>
          ) : (
            <>
              <div className="px-5 pb-4">
                <DashboardChart
                  type="bar"
                  data={usuariosChartData}
                  options={usuariosChartOptions}
                  className="h-56 w-full"
                />
              </div>

              <div>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                      <th className="sticky top-0 bg-white px-5 py-2 font-medium">Nombre</th>
                      <th className="sticky top-0 bg-white px-3 py-2 font-medium">Tickets</th>
                      <th className="sticky top-0 bg-white px-5 py-2 font-medium">Tipo habitual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.usuarios.map((usuario) => (
                      <tr key={usuario.nombre} className="border-t border-gray-100">
                        <td className="px-5 py-3 text-sm font-medium text-neutral-800">
                          {usuario.nombre}
                        </td>
                        <td className="px-3 py-3 text-sm text-neutral-700 tabular-nums">
                          {usuario.total}
                        </td>
                        <td className="px-5 py-3">
                          <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                            {usuario.tipoHabitual}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
        </>
        )}
      </main>
    </div>
  )
}
