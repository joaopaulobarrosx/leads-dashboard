"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardMetrics } from "@/components/dashboard-metrics"
import { LeadsTable } from "@/components/leads-table"
import { getCurrentUser, onAuthStateChange } from "@/lib/supabase"

function Win2kTaskbar() {
  const [time, setTime] = useState("")

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }))
    }
    update()
    const t = setInterval(update, 10000)
    return () => clearInterval(t)
  }, [])

  return (
    <div
      className="fixed bottom-0 left-0 right-0 h-8 flex items-center px-1 gap-1 z-50"
      style={{
        background: "#d4d0c8",
        boxShadow: "0 -2px 0 #ffffff, 0 -1px 0 #dfdfdf",
        borderTop: "1px solid #808080",
        fontFamily: "Tahoma, Arial, sans-serif",
        fontSize: "11px",
      }}
    >
      {/* Start button */}
      <button
        className="h-6 px-2 flex items-center gap-1 font-bold text-xs cursor-pointer"
        style={{
          background: "#d4d0c8",
          boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf",
          fontFamily: "Tahoma, Arial, sans-serif",
          fontWeight: "bold",
        }}
      >
        <span className="text-sm">🪟</span>
        <span style={{ fontStyle: "italic", fontWeight: "bold" }}>Iniciar</span>
      </button>

      <div className="w-px h-5" style={{ background: "#808080", boxShadow: "1px 0 #ffffff" }} />

      {/* Active window button */}
      <button
        className="h-6 px-3 flex items-center gap-1 text-xs cursor-pointer text-white font-bold"
        style={{
          background: "#000080",
          boxShadow: "inset 1px 1px #4040c0, inset -1px -1px #000040",
          fontFamily: "Tahoma, Arial, sans-serif",
          minWidth: "160px",
        }}
      >
        💬 Painel WhatsApp
      </button>

      <div className="flex-1" />

      {/* System tray */}
      <div
        className="flex items-center gap-2 px-2 h-6 text-xs"
        style={{
          boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff",
          fontFamily: "Tahoma, Arial, sans-serif",
        }}
      >
        <span title="WhatsApp Ativo">💬</span>
        <span title="Rede">🌐</span>
        <span title="Volume">🔊</span>
        <div className="w-px h-3" style={{ background: "#808080" }} />
        <span className="font-bold">{time}</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { user, error } = await getCurrentUser()
        if (user && !error) {
          setIsAuthenticated(true)
          setUser(user)
        } else {
          router.push("/")
        }
      } catch (error) {
        console.error("[error]", error)
        router.push("/")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()

    let subscription: any = null

    const setupAuthListener = async () => {
      try {
        const { data } = await onAuthStateChange((user) => {
          if (user) {
            setIsAuthenticated(true)
            setUser(user)
          } else {
            setIsAuthenticated(false)
            setUser(null)
            router.push("/")
          }
        })
        subscription = data.subscription
      } catch (error) {
        console.error("[v0] Auth listener setup failed:", error)
      }
    }

    setupAuthListener()

    return () => {
      if (subscription) subscription.unsubscribe()
    }
  }, [router])

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#008080", fontFamily: "Tahoma, Arial, sans-serif" }}
      >
        {/* Win2k loading dialog */}
        <div
          style={{
            background: "#d4d0c8",
            boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf, 6px 6px 0 rgba(0,0,0,0.3)",
            width: "300px",
            fontFamily: "Tahoma, Arial, sans-serif",
          }}
        >
          <div
            className="flex items-center gap-1.5 px-2 py-1"
            style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}
          >
            <span className="text-white text-xs font-bold">⏳ Verificando autenticação...</span>
          </div>
          <div className="p-4 flex flex-col items-center gap-3">
            <div className="text-xs text-black">Por favor, aguarde enquanto o sistema carrega.</div>
            <div
              className="w-full h-4 relative overflow-hidden"
              style={{ boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff" }}
            >
              <div
                className="absolute top-0 h-full animate-pulse"
                style={{ background: "#000080", width: "70%", left: 0 }}
              />
            </div>
            <div className="text-[10px] text-gray-500">Conectando ao servidor...</div>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    /* Win2k desktop */
    <div
      className="win-desktop"
      style={{
        background: "#008080",
        minHeight: "100vh",
        paddingBottom: "36px",
        fontFamily: "Tahoma, Arial, sans-serif",
      }}
    >
      {/* Main application window */}
      <div
        className="mx-auto"
        style={{
          maxWidth: "1400px",
          background: "#d4d0c8",
          boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf, 4px 4px 0 rgba(0,0,0,0.3)",
          margin: "8px",
        }}
      >
        {/* Window chrome */}
        <DashboardHeader user={user} />

        {/* Window content area */}
        <main
          className="p-3 space-y-3"
          style={{
            background: "#d4d0c8",
            minHeight: "calc(100vh - 120px)",
          }}
        >
          <DashboardMetrics />
          <LeadsTable />
        </main>
      </div>

      {/* Taskbar */}
      <Win2kTaskbar />
    </div>
  )
}
