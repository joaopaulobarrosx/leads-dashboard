"use client"

import { useState, useEffect } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { getClientes, updateClienteStatus, type Cliente } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"

const ITEMS_PER_PAGE = 20

export function LeadsTable() {
  const [currentPage, setCurrentPage] = useState(1)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [showFollowUpFilter, setShowFollowUpFilter] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const { toast } = useToast()

  const loadClientes = async () => {
    setLoading(true)
    try {
      const data = await getClientes()
      if (data.length > 0) setClientes(data)
    } catch (e) {
      console.error("Erro ao carregar clientes:", e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClientes()
  }, [])

  const filteredClientes = showFollowUpFilter ? clientes.filter((c) => c.follow_up >= 1) : clientes
  const totalPages = Math.ceil(filteredClientes.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentClientes = filteredClientes.slice(startIndex, endIndex)

  const handleToggleConversation = async (clienteId: number, clienteName: string | null) => {
    const cliente = clientes.find((c) => c.id === clienteId)
    if (!cliente) return

    const newTravaStatus = !cliente.trava
    const success = await updateClienteStatus(clienteId, newTravaStatus)

    if (success) {
      setClientes((prev) => prev.map((c) => (c.id === clienteId ? { ...c, trava: newTravaStatus } : c)))
      const action = newTravaStatus ? "travada" : "destravada"
      toast({ title: `Conversa ${action}`, description: `A conversa com ${clienteName} foi ${action} com sucesso.` })
    } else {
      toast({ title: "Erro", description: "Não foi possível atualizar o status da conversa.", variant: "destructive" })
    }
  }

  const toggleFollowUpFilter = () => {
    setShowFollowUpFilter(!showFollowUpFilter)
    setCurrentPage(1)
  }

  return (
    <div className="win-window" style={{ fontFamily: "Tahoma, Arial, sans-serif" }}>
      {/* Title bar */}
      <div
        className="flex items-center gap-1.5 px-2 py-1"
        style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}
      >
        <span className="text-white text-xs">💬</span>
        <span className="text-white text-xs font-bold flex-1">Clientes do WhatsApp — Lista de Leads</span>
        <div className="flex gap-0.5">
          {["_", "□", "✕"].map((c, i) => (
            <div
              key={i}
              className="w-4 h-3.5 flex items-center justify-center text-[9px] font-bold text-black cursor-default"
              style={{ background: i === 2 ? "#c05050" : "#d4d0c8", boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff" }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div
        className="flex items-center gap-1 px-2 py-1 flex-wrap"
        style={{ background: "#d4d0c8", borderBottom: "1px solid #808080" }}
      >
        <button
          onClick={loadClientes}
          className="win-btn text-xs flex items-center gap-1 cursor-pointer"
        >
          🔄 Atualizar
        </button>
        <div className="w-px h-5 mx-1" style={{ background: "#808080", boxShadow: "1px 0 #ffffff" }} />
        <button
          onClick={toggleFollowUpFilter}
          className="win-btn text-xs flex items-center gap-1 cursor-pointer"
          style={showFollowUpFilter ? { boxShadow: "inset 1px 1px #404040, inset -1px -1px #ffffff, inset 2px 2px #808080, inset -2px -2px #dfdfdf" } : {}}
        >
          🔍 {showFollowUpFilter ? "✔ " : ""}Follow Up
        </button>
        {showFollowUpFilter && (
          <button
            onClick={() => { setShowFollowUpFilter(false); setCurrentPage(1) }}
            className="win-btn text-xs flex items-center gap-1 cursor-pointer"
          >
            ✖ Limpar Filtro
          </button>
        )}
        <div className="ml-auto flex items-center gap-1">
          {/* Item count panel */}
          <div
            className="px-2 py-0.5 text-[10px]"
            style={{
              background: "#d4d0c8",
              boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff",
            }}
          >
            {filteredClientes.length} {showFollowUpFilter ? "com follow up" : "clientes"} | Pág. {currentPage}/{totalPages || 1}
          </div>
        </div>
      </div>

      {/* Table area */}
      <div style={{ background: "#ffffff" }}>
        {loading ? (
          <div
            className="flex flex-col items-center justify-center py-16 gap-3"
            style={{ background: "#d4d0c8" }}
          >
            {/* Win2k progress bar */}
            <div className="text-xs font-bold">Carregando clientes...</div>
            <div
              className="w-48 h-4 relative overflow-hidden"
              style={{ boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff" }}
            >
              <div
                className="absolute top-0 left-0 h-full animate-pulse"
                style={{ background: "#000080", width: "60%" }}
              />
            </div>
            <div className="text-[10px] text-gray-500">Por favor, aguarde...</div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="win-table" style={{ fontSize: "11px", fontFamily: "Tahoma, Arial, sans-serif" }}>
                <thead>
                  <tr>
                    {["Nome", "Telefone", "Interessado", "Produto", "Status", "Follow Up", "Ações"].map((h) => (
                      <th key={h} style={{ position: "sticky", top: 0 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentClientes.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-500">
                        Nenhum cliente encontrado.
                      </td>
                    </tr>
                  ) : (
                    currentClientes.map((cliente) => (
                      <tr
                        key={cliente.id}
                        onClick={() => setSelectedRow(cliente.id)}
                        style={
                          selectedRow === cliente.id
                            ? { background: "#000080", color: "#ffffff" }
                            : {}
                        }
                      >
                        <td className="font-bold py-0.5">{cliente.nome || "Sem nome"}</td>
                        <td>
                          <span style={{ color: selectedRow === cliente.id ? "#98ffb0" : "#005500", fontFamily: "monospace" }}>
                            📞 {cliente.telefone || "—"}
                          </span>
                        </td>
                        <td>
                          <span
                            className="px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              background: cliente.interessado ? "#008000" : "#c0c0c0",
                              color: cliente.interessado ? "#ffffff" : "#000000",
                              boxShadow: "inset 1px 1px rgba(255,255,255,0.4), inset -1px -1px rgba(0,0,0,0.3)",
                            }}
                          >
                            {cliente.interessado ? "✔ Sim" : "✖ Não"}
                          </span>
                        </td>
                        <td>
                          <span
                            className="block max-w-[130px] truncate text-[10px]"
                            title={cliente.produto_interesse || ""}
                          >
                            {cliente.produto_interesse || "—"}
                          </span>
                        </td>
                        <td>
                          <span
                            className="px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              background: !cliente.trava ? "#008000" : "#c05000",
                              color: "#ffffff",
                              boxShadow: "inset 1px 1px rgba(255,255,255,0.3), inset -1px -1px rgba(0,0,0,0.4)",
                            }}
                          >
                            {!cliente.trava ? "🟢 Ativo" : "🔒 Travado"}
                          </span>
                        </td>
                        <td>
                          <span
                            className="px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              background: cliente.follow_up > 1 ? "#000080" : "#d4d0c8",
                              color: cliente.follow_up > 1 ? "#ffffff" : "#000000",
                              boxShadow: "inset 1px 1px rgba(255,255,255,0.3), inset -1px -1px rgba(0,0,0,0.3)",
                            }}
                          >
                            {cliente.follow_up}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            {/* WhatsApp button */}
                            <button
                              className="win-btn text-[10px] px-1.5 py-0.5 cursor-pointer"
                              title="Conversar no WhatsApp"
                              onClick={(e) => {
                                e.stopPropagation()
                                const phone = cliente.telefone?.replace(/\D/g, "")
                                if (phone) window.open(`https://wa.me/55${phone}`, "_blank")
                              }}
                            >
                              💬 WA
                            </button>

                            {/* Lock/Unlock button */}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <button
                                  className="win-btn text-[10px] px-1.5 py-0.5 cursor-pointer"
                                  onClick={(e) => e.stopPropagation()}
                                  title={cliente.trava ? "Destravar conversa" : "Travar conversa"}
                                >
                                  {cliente.trava ? "🔓" : "🔒"}
                                </button>
                              </AlertDialogTrigger>
                              <AlertDialogContent
                                style={{
                                  background: "#d4d0c8",
                                  boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf, 4px 4px 8px rgba(0,0,0,0.4)",
                                  borderRadius: 0,
                                  border: "none",
                                  fontFamily: "Tahoma, Arial, sans-serif",
                                  fontSize: "11px",
                                  padding: 0,
                                  maxWidth: "360px",
                                }}
                              >
                                {/* Dialog title bar */}
                                <div
                                  className="flex items-center gap-1.5 px-2 py-1"
                                  style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}
                                >
                                  <span className="text-white text-xs font-bold">⚠ Confirmação</span>
                                  <div className="ml-auto w-4 h-3.5 flex items-center justify-center text-[9px] font-bold text-black"
                                    style={{ background: "#c05050", boxShadow: "inset -1px -1px #800000, inset 1px 1px #ff8080" }}>
                                    ✕
                                  </div>
                                </div>
                                <AlertDialogHeader className="p-4 pb-2">
                                  <AlertDialogTitle className="text-sm font-bold text-black">
                                    {cliente.trava ? "Destravar" : "Travar"} conversa com {cliente.nome}?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription className="text-xs text-gray-700 mt-1">
                                    {cliente.trava
                                      ? "A automação do WhatsApp voltará a funcionar normalmente."
                                      : "A automação do WhatsApp será pausada para este cliente."}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="px-4 pb-4 gap-2 flex-row justify-end">
                                  <AlertDialogCancel
                                    className="win-btn text-xs cursor-pointer"
                                    style={{ background: "#d4d0c8", border: "none", borderRadius: 0, boxShadow: "inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #dfdfdf" }}
                                  >
                                    Cancelar
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleToggleConversation(cliente.id, cliente.nome)}
                                    className="win-btn text-xs cursor-pointer font-bold"
                                    style={{ background: "#000080", color: "#ffffff", border: "none", borderRadius: 0, boxShadow: "inset -1px -1px #000040, inset 1px 1px #4040ff" }}
                                  >
                                    {cliente.trava ? "Destravar" : "Travar"}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Status bar / Pagination */}
            <div
              className="flex items-center justify-between px-2 py-1 gap-2"
              style={{
                background: "#d4d0c8",
                boxShadow: "inset 0 1px #808080",
                fontFamily: "Tahoma, Arial, sans-serif",
                fontSize: "11px",
              }}
            >
              {/* Status panels */}
              <div className="flex items-center gap-1">
                <div
                  className="px-2 py-0.5 text-[10px]"
                  style={{ boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff" }}
                >
                  {filteredClientes.length} objetos
                </div>
                <div
                  className="px-2 py-0.5 text-[10px]"
                  style={{ boxShadow: "inset 1px 1px #808080, inset -1px -1px #ffffff" }}
                >
                  Pág. {currentPage} de {totalPages || 1}
                </div>
                {showFollowUpFilter && (
                  <div
                    className="px-2 py-0.5 text-[10px] text-white"
                    style={{ background: "#000080", boxShadow: "inset 1px 1px #4040ff, inset -1px -1px #000040" }}
                  >
                    🔍 Filtro: Follow Up ativo
                  </div>
                )}
              </div>

              {/* Pagination buttons */}
              <div className="flex items-center gap-1">
                <button
                  className="win-btn text-xs px-2 cursor-pointer disabled:opacity-40"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  ◀ Anterior
                </button>
                <div className="flex gap-0.5">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let p: number
                    if (totalPages <= 5) p = i + 1
                    else if (currentPage <= 3) p = i + 1
                    else if (currentPage >= totalPages - 2) p = totalPages - 4 + i
                    else p = currentPage - 2 + i
                    return (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className="text-[10px] font-bold w-6 h-5 cursor-pointer"
                        style={{
                          fontFamily: "Tahoma, Arial, sans-serif",
                          background: currentPage === p ? "#000080" : "#d4d0c8",
                          color: currentPage === p ? "#ffffff" : "#000000",
                          boxShadow: currentPage === p
                            ? "inset 1px 1px #000040, inset -1px -1px #4040ff"
                            : "inset -1px -1px #404040, inset 1px 1px #ffffff",
                          border: "none",
                        }}
                      >
                        {p}
                      </button>
                    )
                  })}
                </div>
                <button
                  className="win-btn text-xs px-2 cursor-pointer disabled:opacity-40"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  Próxima ▶
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
