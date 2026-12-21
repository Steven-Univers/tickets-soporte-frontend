import { useEffect, useRef } from 'react'
import {
  Chart,
  type ChartConfiguration,
  type ChartData,
  type ChartOptions,
  type ChartType,
} from 'chart.js/auto'

type DashboardChartProps = {
  type: ChartType
  data: ChartData
  options?: ChartOptions
  className?: string
}

export function DashboardChart({ type, data, options, className }: DashboardChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    chartRef.current?.destroy()

    const config = {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...options,
      },
    } as ChartConfiguration

    chartRef.current = new Chart(canvas, config)

    return () => {
      chartRef.current?.destroy()
      chartRef.current = null
    }
  }, [type, data, options])

  return (
    <div className={className}>
      <canvas ref={canvasRef} />
    </div>
  )
}
