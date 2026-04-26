"use client";

import { useState } from "react";
import { X, CalendarDays, Clock, User, Stethoscope, FileText, Video } from "lucide-react";
import type { Medico, Paciente } from "@/lib/types";

interface Props {
  fechar: () => void;
  onGuardar: (dados: {
    pacienteId: string;
    medicoId: string;
    data: string;
    hora: string;
    tipo: "presencial" | "teleconsulta";
    notas: string;
  }) => void;
  medicos?: Medico[];
  pacientes?: Paciente[];
}

export default function NovaConsultaModal({ fechar, onGuardar, medicos = [], pacientes = [] }: Props) {
  const [form, setForm] = useState({
    pacienteId: "",
    medicoId: "",
    data: new Date().toISOString().split("T")[0],
    hora: "09:00",
    tipo: "presencial" as "presencial" | "teleconsulta",
    notas: "",
  });

  const atualizar = (campo: string, valor: string) =>
    setForm((prev) => ({ ...prev, [campo]: valor }));

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pacienteId || !form.medicoId) return;
    onGuardar(form);
    fechar();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#1B2B5E" }}
            >
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Nova Consulta</h2>
              <p className="text-xs text-gray-500">Preencha os dados abaixo</p>
            </div>
          </div>
          <button
            onClick={fechar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={submeter} className="px-6 py-5 space-y-4">
          {/* Paciente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                Paciente
              </span>
            </label>
            <select
              required
              value={form.pacienteId}
              onChange={(e) => atualizar("pacienteId", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ "--tw-ring-color": "#2DD4BF" } as React.CSSProperties}
            >
              <option value="">Selecionar paciente...</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Médico */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                Médico
              </span>
            </label>
            <select
              required
              value={form.medicoId}
              onChange={(e) => atualizar("medicoId", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "#2DD4BF" } as React.CSSProperties}
            >
              <option value="">Selecionar médico...</option>
              {medicos
                .filter((m) => m.ativo)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} — {m.especialidade}
                  </option>
                ))}
            </select>
          </div>

          {/* Data e Hora */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                  Data
                </span>
              </label>
              <input
                type="date"
                required
                value={form.data}
                onChange={(e) => atualizar("data", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                  Hora
                </span>
              </label>
              <input
                type="time"
                required
                value={form.hora}
                onChange={(e) => atualizar("hora", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2"
              />
            </div>
          </div>

          {/* Tipo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tipo de Consulta
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(["presencial", "teleconsulta"] as const).map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => atualizar("tipo", tipo)}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                    form.tipo === tipo
                      ? "border-transparent text-white"
                      : "border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                  style={
                    form.tipo === tipo
                      ? { backgroundColor: "#1B2B5E", borderColor: "#1B2B5E" }
                      : {}
                  }
                >
                  {tipo === "teleconsulta" ? (
                    <Video className="w-4 h-4" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                  {tipo === "presencial" ? "Presencial" : "Teleconsulta"}
                </button>
              ))}
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                Notas (opcional)
              </span>
            </label>
            <textarea
              value={form.notas}
              onChange={(e) => atualizar("notas", e.target.value)}
              rows={3}
              placeholder="Motivo da consulta, observações..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 resize-none"
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={fechar}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-colors hover:opacity-90"
              style={{ backgroundColor: "#2DD4BF" }}
            >
              Marcar Consulta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
