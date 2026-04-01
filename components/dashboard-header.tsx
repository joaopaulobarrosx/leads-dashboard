"use client"

import { useRouter } from "next/navigation"
import { signOut } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"

interface DashboardHeaderProps {
  user?: any
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const router = useRouter()
  const { toast } = useToast()

  const handleLogout = async () => {
    try {
      const { error } = await signOut()
      if (error) {
        toast({ title: "Erro ao sair", description: error.message, variant: "destructive" })
      } else {
        toast({ title: "Logout realizado", description: "Você foi desconectado com sucesso" })
        router.push("/")
      }
    } catch {
      toast({ title: "Erro ao sair", description: "Ocorreu um erro inesperado", variant: "destructive" })
    }
  }

  return (
    <header>
      {/* Win2k Title Bar */}
      <div className="win-titlebar px-3 py-1.5">
        <div className="flex items-center gap-1.5 flex-1">
          {/* App icon */}
          <div className="w-4 h-4 bg-[#25d366] flex items-center justify-center flex-shrink-0" style={{ boxShadow: "inset 1px 1px #00ff88, inset -1px -1px #005500" }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="4.5" fill="#25d366" stroke="#005500" strokeWidth="0.5"/>
              <path d="M3 6.5 C3 6.5 3.5 8 5 8 C6.5 8 7.5 6.5 7 5 C6.5 3.5 5 3 5 3 C5 3 4 3.5 3.5 5 L2.5 8 L3 6.5Z" fill="white"/>
            </svg>
          </div>
          <span className="font-bold text-white text-xs tracking-wide">
            {process.env.NEXT_PUBLIC_DASHBOARD_NAME ?? "Painel Atendimento"} — WhatsApp Lead Manager
          </span>
        </div>

        {/* Window control buttons */}
        <div className="flex items-center gap-0.5">
          <button
            className="w-5 h-4 text-xs flex items-center justify-center font-bold text-black leading-none"
            style={{ background: "#d4d0c8", boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf" }}
            aria-label="Minimize"
            tabIndex={-1}
          >
            _
          </button>
          <button
            className="w-5 h-4 text-xs flex items-center justify-center font-bold text-black"
            style={{ background: "#d4d0c8", boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf" }}
            aria-label="Maximize"
            tabIndex={-1}
          >
            □
          </button>
          <button
            className="w-5 h-4 text-xs flex items-center justify-center font-bold text-black"
            style={{ background: "#c05050", boxShadow: "inset -1px -1px #800000, inset 1px 1px #ff8080, inset -2px -2px #a00000, inset 2px 2px #ffb0b0" }}
            aria-label="Close"
            tabIndex={-1}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Menu bar */}
      <div
        className="px-2 py-0.5 flex items-center justify-between"
        style={{ background: "#d4d0c8", borderBottom: "1px solid #808080" }}
      >
        <nav className="flex items-center gap-0">
          {["Arquivo", "Editar", "Ver", "Ferramentas", "Ajuda"].map((item) => (
            <button
              key={item}
              className="px-3 py-0.5 text-xs text-black hover:bg-[#000080] hover:text-white focus:bg-[#000080] focus:text-white"
              style={{ fontFamily: "Tahoma, Arial, sans-serif" }}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="text-xs text-black" style={{ fontFamily: "Tahoma, Arial, sans-serif" }}>
            Usuário: <strong>{user?.email || "Não identificado"}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="win-btn text-xs flex items-center gap-1 cursor-pointer"
            style={{ fontFamily: "Tahoma, Arial, sans-serif", fontSize: "11px" }}
          >
            <span>🚪</span>
            Sair do Sistema
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div
        className="px-2 py-1 flex items-center gap-1"
        style={{ background: "#d4d0c8", borderBottom: "1px solid #808080" }}
      >
        {[
          { icon: "◀", label: "Voltar" },
          { icon: "▶", label: "Avançar" },
          { icon: "🔄", label: "Atualizar" },
          { icon: "🏠", label: "Início" },
        ].map(({ icon, label }) => (
          <button
            key={label}
            className="win-btn flex flex-col items-center justify-center gap-0.5 w-12 h-10 text-xs cursor-pointer"
            title={label}
          >
            <span className="text-sm leading-none">{icon}</span>
            <span className="text-[9px] leading-none">{label}</span>
          </button>
        ))}
        <div className="w-px h-8 mx-1" style={{ background: "#808080", boxShadow: "1px 0 #ffffff" }} />
        {/* Address bar */}
        <div className="flex items-center gap-1 flex-1">
          <span className="text-xs font-bold" style={{ fontFamily: "Tahoma, Arial, sans-serif" }}>Endereço</span>
          <div
            className="flex-1 flex items-center px-1 h-6 text-xs"
            style={{
              background: "#ffffff",
              boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff, inset 2px 2px #404040",
              fontFamily: "Tahoma, Arial, sans-serif",
            }}
          >
            C:\Dashboard\WhatsApp\Leads
          </div>
          <button className="win-btn text-xs px-2 h-6 cursor-pointer">Ir</button>
        </div>
      </div>
    </header>
  )
}
