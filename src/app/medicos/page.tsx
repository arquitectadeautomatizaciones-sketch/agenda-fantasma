"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Phone,
  Mail,
  Stethoscope,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import LayoutPrincipal from "@/components/LayoutPrincipal";
import { getMedicos, getConsultas } from "@/lib/queries";
import { Medico, Consulta } from "@/lib/types";

export default function Medicos() {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState<"todos" | "ativo" | "inativo">("todos");

  useEffect(() => {
    Promise.all([getMedicos(), getConsultas()]).then(([m, c]) => {
      setMedicos(m);
      setConsultas(c);
    });
  }, []);

  const filtrados = medicos.filter((m) => {
    const matchPesquisa =
      m.nome.toLowerCase().includes(pesquisa.toLowerCase()) ||
      m.especialidade.toLowerCase().includes(pesquisa.toLowerCase());
    const matchAtivo =
      filtroAtivo === "todos" ||
      (filtroAtivo === "ativo" && m.ativo) ||
      (filtroAtivo === "inativo" && !m.ativo);
    return matchPesquisa && matchAtivo;
  });

  const consultasPorMedico = (medicoId: string) =>
    consultas.filter((c) => c.medicoId === medicoId).length;

  return (
    <LayoutPrincipal titulo="Médicos">
      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Pesquisar médico ou especialidade..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
          />
        </div>
        <div className="flex gap-2">
          {(["todos", "ativo", "inativo"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFiltroAtivo(f)}
              className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                filtroAtivo === f
                  ? "text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
              style={filtroAtivo === f ? { backgroundColor: "#1B2B5E" } : {}}
            >
              {f === "todos" ? "Todos" : f === "ativo" ? "Ativos" : "Inativos"}
            </button>
          ))}
        </div>
        <button
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all flex-shrink-0"
          style={{ backgroundColor: "#2DD4BF" }}
        >
          <Plus className="w-4 h-4" />
          Novo Médico
        </button>
      </div>

      {/* Grid de médicos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-gray-100 py-16 text-center">
            <Stethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nenhum médico encontrado</p>
          </div>
        ) : (
          filtrados.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Cabeçalho do card */}
              <div
                className="px-5 pt-5 pb-4"
                style={{ background: "linear-gradient(135deg, #1B2B5E 0%, #253d82 100%)" }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-base"
                    style={{ backgroundColor: "#2DD4BF" }}
                  >
                    {m.avatar}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      m.ativo
                        ? "bg-green-400/20 text-green-300"
                        : "bg-red-400/20 text-red-300"
                    }`}
                  >
                    {m.ativo ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    )}
                    {m.ativo ? "Ativo" : "Inativo"}
                  </span>
                </div>
                <h3 className="text-white font-semibold mt-3 leading-tight">{m.nome}</h3>
                <p className="text-white/70 text-sm mt-0.5">{m.especialidade}</p>
              </div>

              {/* Corpo do card */}
              <div className="px-5 py-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 flex-shrink-0" style={{ color: "#2DD4BF" }} />
                  {m.telefone}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 flex-shrink-0" style={{ color: "#2DD4BF" }} />
                  <span className="truncate">{m.email}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Stethoscope className="w-3.5 h-3.5" />
                    {consultasPorMedico(m.id)} consulta(s)
                  </div>
                  <button
                    className="text-xs font-medium px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                    style={{ backgroundColor: "#EEF1FA", color: "#1B2B5E" }}
                  >
                    Ver agenda
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </LayoutPrincipal>
  );
}
