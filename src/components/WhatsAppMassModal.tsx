"use client";

import { useState } from "react";
import { X, MessageCircle, Send, CheckCircle2, Loader2, User, Phone } from "lucide-react";
import { EntradaListaEspera } from "@/lib/types";

interface Props {
  consulta: {
    especialidade: string;
    medicoNome: string;
    data: string;
    hora: string;
  };
  candidatos: EntradaListaEspera[];
  fechar: () => void;
}

type EstadoEnvio = "idle" | "enviando" | "concluido";

export default function WhatsAppMassModal({ consulta, candidatos, fechar }: Props) {
  const [selecionados, setSelecionados] = useState<Set<string>>(
    new Set(candidatos.filter((c) => c.estado === "aguardando").map((c) => c.id))
  );
  const [mensagem, setMensagem] = useState(
    `Olá {{nome}}! 👋 Há uma vaga disponível para ${consulta.especialidade} com ${consulta.medicoNome} em ${consulta.data} às ${consulta.hora}. Deseja marcar? Responda SIM para confirmar ou aceda a agendafantasma.pt/book/clinica-central`
  );
  const [estado, setEstado] = useState<EstadoEnvio>("idle");
  const [enviados, setEnviados] = useState<string[]>([]);

  const alternarSelecao = (id: string) => {
    setSelecionados((prev) => {
      const novo = new Set(prev);
      novo.has(id) ? novo.delete(id) : novo.add(id);
      return novo;
    });
  };

  const enviar = async () => {
    if (selecionados.size === 0) return;
    setEstado("enviando");

    // Simula envio via WhatsApp Business API (Meta Cloud API)
    // Em produção: POST https://graph.facebook.com/v19.0/{phoneNumberId}/messages
    await new Promise((r) => setTimeout(r, 1800));

    setEnviados([...selecionados]);
    setEstado("concluido");
  };

  const totalAguardando = candidatos.filter((c) => c.estado === "aguardando").length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-green-500">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Recuperar Vaga via WhatsApp</h2>
              <p className="text-xs text-gray-500">
                {totalAguardando} paciente(s) em espera para {consulta.especialidade}
              </p>
            </div>
          </div>
          <button onClick={fechar} className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {estado === "concluido" ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Mensagens enviadas!</h3>
            <p className="text-gray-500 text-sm mb-1">
              {enviados.length} mensagem(ns) enviada(s) com sucesso via WhatsApp Business.
            </p>
            <p className="text-gray-400 text-xs">
              Os pacientes receberão a notificação em instantes.
            </p>
            <button
              onClick={fechar}
              className="mt-6 px-6 py-2.5 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all"
              style={{ backgroundColor: "#1B2B5E" }}
            >
              Fechar
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Vaga disponível */}
              <div className="rounded-xl p-4 border-2" style={{ borderColor: "#2DD4BF", backgroundColor: "#f0fdfb" }}>
                <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "#1B2B5E" }}>
                  Vaga disponível
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">{consulta.especialidade}</span> &bull; {consulta.medicoNome}
                </p>
                <p className="text-sm text-gray-500">{consulta.data} às {consulta.hora}</p>
              </div>

              {/* Mensagem */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mensagem a enviar
                </label>
                <textarea
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 resize-none"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Use <code className="bg-gray-100 px-1 rounded">{"{{nome}}"}</code> para personalizar com o nome do paciente.
                </p>
              </div>

              {/* Lista de candidatos */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Pacientes em lista de espera
                  </label>
                  <button
                    onClick={() => {
                      const aguardando = candidatos
                        .filter((c) => c.estado === "aguardando")
                        .map((c) => c.id);
                      setSelecionados(new Set(aguardando));
                    }}
                    className="text-xs font-medium hover:opacity-80"
                    style={{ color: "#2DD4BF" }}
                  >
                    Seleccionar todos
                  </button>
                </div>
                <div className="space-y-2">
                  {candidatos.map((p) => {
                    const selec = selecionados.has(p.id);
                    const jaAgendado = p.estado === "agendado";
                    return (
                      <button
                        key={p.id}
                        onClick={() => !jaAgendado && alternarSelecao(p.id)}
                        disabled={jaAgendado}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                          jaAgendado
                            ? "opacity-40 cursor-not-allowed border-gray-100"
                            : selec
                            ? "border-green-400 bg-green-50"
                            : "border-gray-100 hover:border-gray-300"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
                          selec ? "bg-green-500 border-green-500" : "border-gray-300"
                        }`}>
                          {selec && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: p.prioridade === "urgente" ? "#dc2626" : "#2DD4BF" }}
                        >
                          {p.pacienteNome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">{p.pacienteNome}</span>
                            {p.prioridade === "urgente" && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">
                                Urgente
                              </span>
                            )}
                            {jaAgendado && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">
                                Já agendado
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <Phone className="w-3 h-3" />
                              {p.telefone}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <User className="w-3 h-3" />
                              {p.notas || "Sem notas"}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Rodapé */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-3 flex-shrink-0">
              <button
                onClick={fechar}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={enviar}
                disabled={selecionados.size === 0 || estado === "enviando"}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-green-500 hover:bg-green-600"
              >
                {estado === "enviando" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    A enviar...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Enviar a {selecionados.size} paciente(s)
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
