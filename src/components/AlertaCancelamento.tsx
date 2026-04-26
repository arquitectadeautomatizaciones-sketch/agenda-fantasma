"use client";

import { useState } from "react";
import { AlertTriangle, MessageCircle, X, Clock, Stethoscope } from "lucide-react";
import { Consulta, EntradaListaEspera } from "@/lib/types";
import WhatsAppMassModal from "./WhatsAppMassModal";

interface Props {
  canceladas: Consulta[];
  listaEspera: EntradaListaEspera[];
}

export default function AlertaCancelamento({ canceladas, listaEspera }: Props) {
  const [dispensadas, setDispensadas] = useState<Set<string>>(new Set());
  const [modalConsulta, setModalConsulta] = useState<Consulta | null>(null);

  const visiveis = canceladas.filter((c) => !dispensadas.has(c.id));
  if (visiveis.length === 0) return null;

  const candidatosPara = (c: Consulta) =>
    listaEspera.filter((e) => e.especialidade === c.especialidade);

  return (
    <>
      <div className="mb-6 space-y-2">
        {visiveis.map((c) => {
          const numCandidatos = candidatosPara(c).filter((e) => e.estado === "aguardando").length;
          return (
            <div
              key={c.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl border-2 border-amber-200 bg-amber-50"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-amber-100 flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-amber-900">
                    Consulta cancelada hoje
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-amber-700">
                      <Clock className="w-3 h-3" />
                      {c.hora} — {c.pacienteNome}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-amber-700">
                      <Stethoscope className="w-3 h-3" />
                      {c.medicoNome}
                    </span>
                  </div>
                  {numCandidatos > 0 && (
                    <p className="text-xs text-amber-600 mt-1">
                      {numCandidatos} paciente(s) em lista de espera para {c.especialidade}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setModalConsulta(c)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Recuperar Vaga
                </button>
                <button
                  onClick={() => setDispensadas((prev) => new Set([...prev, c.id]))}
                  className="p-2 rounded-xl hover:bg-amber-100 transition-colors text-amber-500"
                  title="Dispensar alerta"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalConsulta && (
        <WhatsAppMassModal
          consulta={{
            especialidade: modalConsulta.especialidade,
            medicoNome: modalConsulta.medicoNome,
            data: modalConsulta.data,
            hora: modalConsulta.hora,
          }}
          candidatos={candidatosPara(modalConsulta)}
          fechar={() => setModalConsulta(null)}
        />
      )}
    </>
  );
}
