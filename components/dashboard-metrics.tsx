"use client"

import { useState, useEffect } from "react"
import { getClientes, type Cliente } from "@/lib/supabase"

const calculateMetrics = (clientes: Cliente[]) => {
  const totalLeads = clientes.length
  const interestedLeads = clientes.filter((c) => c.interessado).length
  const leadsLast7Days = clientes.filter((c) => {
    const d = new Date(c.created_at)
    const ago = new Date()
    ago.setDate(ago.getDate() - 7)
    return d >= ago
  }).length
  const conversasTravadas = clientes.filter((c) => c.trava).length
  return { totalLeads, interestedLeads, leadsLast7Days, conversasTravadas }
}

interface MetricCardProps {
  title: string
  value: string | number
  icon: string
  accent: string
  subtitle: string
  statusLight: string
}

function Win2kMetricCard({ title, value, icon, accent, subtitle, statusLight }: MetricCardProps) {
  return (
    <div
      className="win-window"
      style={{ fontFamily: "Tahoma, Arial, sans-serif" }}
    >
      {/* Mini title bar */}
      <div
        className="flex items-center gap-1 px-1.5 py-0.5"
        style={{ background: `linear-gradient(to right, ${accent}, ${accent}aa)` }}
      >
        <span className="text-white text-[10px] font-bold truncate">{title}</span>
        <div className="ml-auto flex gap-0.5">
          <div className="w-3 h-3 flex items-center justify-center text-[8px] text-black font-bold"
            style={{ background: "#d4d0c8", boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff" }}>_</div>
          <div className="w-3 h-3 flex items-center justify-center text-[8px] text-black font-bold"
            style={{ background: "#d4d0c8", boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff" }}>✕</div>
        </div>
      </div>

      {/* Content */}
      <div className="p-3" style={{ background: "#d4d0c8" }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl">{icon}</span>
          <div
            className="px-1.5 py-0.5 text-[10px] font-bold"
            style={{
              background: "#d4d0c8",
              boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff",
              color: "#444444"
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          className="text-center py-2 mb-2"
          style={{
            background: "#ffffff",
            boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff, inset 2px 2px #404040",
          }}
        >
          <span className="win-metric-value">{value}</span>
        </div>

        {/* Status bar */}
        <div
          className="flex items-center gap-1 px-1 py-0.5"
          style={{
            background: "#d4d0c8",
            boxShadow: "inset 0 1px #808080",
            fontSize: "10px",
          }}
        >
          <div className="w-2 h-2 rounded-full" style={{ background: statusLight }} />
          <span className="text-[10px]">Online</span>
          <span className="ml-auto text-[10px] text-gray-500">Sistema OK</span>
        </div>
      </div>
    </div>
  )
}

export function DashboardMetrics() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    getClientes()
      .then((data) => { if (data.length > 0) setClientes(data) })
      .catch((e) => console.error("Erro ao carregar clientes:", e))
      .finally(() => setLoading(false))
  }, [])

  const metrics = calculateMetrics(clientes)

  const cards = [
    {
      title: "Total de Leads",
      value: loading ? "..." : metrics.totalLeads.toLocaleString(),
      icon: "📞",
      accent: "#000080",
      subtitle: "Contatos WhatsApp",
      statusLight: "#00aa00",
    },
    {
      title: "Leads Interessados",
      value: loading ? "..." : metrics.interestedLeads,
      icon: "✅",
      accent: "#006400",
      subtitle: "Resp. Positivo",
      statusLight: "#00aa00",
    },
    {
      title: "Novos — 7 dias",
      value: loading ? "..." : metrics.leadsLast7Days,
      icon: "🕐",
      accent: "#00008b",
      subtitle: "Esta semana",
      statusLight: "#0000aa",
    },
    {
      title: "Conversas Travadas",
      value: loading ? "..." : metrics.conversasTravadas,
      icon: "🔒",
      accent: "#8b0000",
      subtitle: "Pausadas",
      statusLight: "#cc0000",
    },
  ]

  return (
    <div style={{ fontFamily: "Tahoma, Arial, sans-serif" }}>
      {/* Section header like a Windows folder */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 mb-3"
        style={{
          background: "#d4d0c8",
          boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf",
        }}
      >
        <span className="text-lg">📊</span>
        <div>
          <div className="font-bold text-sm text-black">Dashboard WhatsApp</div>
          <div className="text-[10px] text-gray-600">Acompanhe o atendimento em tempo real</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div
            className="px-2 py-0.5 text-[10px]"
            style={{
              background: loading ? "#ffcc00" : "#00aa00",
              color: loading ? "#000" : "#fff",
              boxShadow: "inset 1px 1px rgba(255,255,255,0.5), inset -1px -1px rgba(0,0,0,0.3)",
            }}
          >
            {loading ? "⏳ Carregando..." : "✔ Dados atualizados"}
          </div>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Win2kMetricCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
