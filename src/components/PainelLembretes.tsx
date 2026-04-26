"use client";

import { useState } from "react";
import { Bell, CheckCircle2, XCircle, Clock, Send, Loader2, MessageCircle, Mail, Phone } from "lucide-react";
import { Lembrete } from "@/lib/types";

const labelTipo: Record<string, string> = {
  confirmacao: "Confirmação",
  lembrete24h: "Lembrete 24h",
  lembrete1h: "Lembrete 1h",
  followup: "Seguimento",
};

const iconeCanal = {
  whatsapp: MessageCircle,
  sms: Phone,
  email: Mail,
};

const corCanal = {
  whatsapp: "#22c55e",
  sms: "#3b82f6",
  email: "#6366f1",
};

interface Props {
  lembretes: Lembrete[];
}

export default function PainelLembretes({ lembretes }: Props) {
  const [enviando, setEnviando] = useState<string | null>(null);
  const [estado, setEstado] = useState<Record<string, Lembrete["estado"]>>(
    Object.fromEntries(lembretes.map((l) => [l.id, l.estado]))
  );

  const enviarAgora = async (id: string) => {
    setEnviando(id);
    await new Promise((r) => setTimeout(r, 1200));
    setEstado((prev) => ({ ...prev, [id]: "enviado" }));
    setEnviando(null);
  };

  const pendentes = lembretes.filter((l) => estado[l.id] === "pendente");
  const enviados = lembretes.filter((l) => estado[l.id] === "enviado");
  const falhados = lembretes.filter((l) => estado[l.id] === "falhou");

  const renderItem = (l: Lembrete) => {
    const est = estado[l.id];
    const CanalIcon = iconeCanal[l.canal];
    return (
      <div key={l.id} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${corCanal[l.canal]}20` }}
        >
          <CanalIcon className="w-3.5 h-3.5" style={{ color: corCanal[l.canal] }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-900 truncate">{l.pacienteNome}</p>
          <p className="text-xs text-gray-400 truncate">
            {labelTipo[l.tipo]} · {l.horaConsulta} · {l.dataConsulta}
          </p>
        </div>
        <div className="flex-shrink-0">
          {est === "enviado" && (
            <CheckCircle2 className="w-4 h-4 text-green-500" />
          )}
          {est === "falhou" && (
            <XCircle className="w-4 h-4 text-red-400" />
          )}
          {est === "pendente" && (
            <button
              onClick={() => enviarAgora(l.id)}
              disabled={enviando === l.id}
              className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg transition-all disabled:opacity-50"
              style={{ backgroundColor: "#EEF1FA", color: "#1B2B5E" }}
            >
              {enviando === l.id ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Send className="w-3 h-3" />
              )}
              Enviar
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4" style={{ color: "#1B2B5E" }} />
          <h3 className="font-semibold text-gray-900">Lembretes Automáticos</h3>
        </div>
        <div className="flex items-center gap-2">
          {pendentes.length > 0 && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
              {pendentes.length} pendente(s)
            </span>
          )}
        </div>
      </div>

      {/* Resumo rápido */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: "Enviados", valor: enviados.length, cor: "#16a34a", fundo: "#f0fdf4" },
          { label: "Pendentes", valor: pendentes.length, cor: "#d97706", fundo: "#fffbeb" },
          { label: "Falhados", valor: falhados.length, cor: "#dc2626", fundo: "#fef2f2" },
        ].map(({ label, valor, cor, fundo }) => (
          <div key={label} className="rounded-xl p-2 text-center" style={{ backgroundColor: fundo }}>
            <p className="text-lg font-bold" style={{ color: cor }}>{valor}</p>
            <p className="text-xs" style={{ color: cor }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Lista */}
      <div className="max-h-56 overflow-y-auto">
        {pendentes.length > 0 && (
          <div className="mb-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
              A enviar
            </p>
            {pendentes.map(renderItem)}
          </div>
        )}
        {falhados.length > 0 && (
          <div className="mb-1">
            <p className="text-xs font-semibold text-red-400 uppercase tracking-wide mb-1">
              Falhados
            </p>
            {falhados.map(renderItem)}
          </div>
        )}
        {enviados.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
              Enviados
            </p>
            {enviados.map(renderItem)}
          </div>
        )}
      </div>

      {/* Indicador automático */}
      <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <p className="text-xs text-gray-400">Sistema automático activo — próximo envio em 47 min</p>
      </div>
    </div>
  );
}
