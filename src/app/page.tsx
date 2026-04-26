"use client";

import { useState, useEffect } from "react";
import {
  CalendarDays,
  Users,
  Stethoscope,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Video,
  Plus,
  ArrowRight,
} from "lucide-react";
import LayoutPrincipal from "@/components/LayoutPrincipal";
import EstadoBadge from "@/components/EstadoBadge";
import NovaConsultaModal from "@/components/NovaConsultaModal";
import AlertaCancelamento from "@/components/AlertaCancelamento";
import PainelLembretes from "@/components/PainelLembretes";
import { getConsultas, getMedicos, getPacientes, getListaEspera } from "@/lib/queries";
import { lembretes } from "@/lib/dados";
import { Consulta, Medico, Paciente, EntradaListaEspera } from "@/lib/types";
import { format } from "date-fns";
import Link from "next/link";

const hoje = format(new Date(), "yyyy-MM-dd");

export default function Painel() {
  const [modalAberto, setModalAberto] = useState(false);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [listaEspera, setListaEspera] = useState<EntradaListaEspera[]>([]);

  useEffect(() => {
    Promise.all([getConsultas(), getMedicos(), getPacientes(), getListaEspera()]).then(
      ([c, m, p, e]) => {
        setConsultas(c);
        setMedicos(m);
        setPacientes(p);
        setListaEspera(e);
      }
    );
  }, []);

  const consultasHoje = consultas.filter((c) => c.data === hoje);
  const canceladasHoje = consultasHoje.filter((c) => c.estado === "cancelada");
  const confirmadas = consultas.filter((c) => c.estado === "confirmada").length;
  const pendentes = consultas.filter((c) => c.estado === "pendente").length;
  const canceladas = consultas.filter((c) => c.estado === "cancelada").length;
  const medicosAtivos = medicos.filter((m) => m.ativo).length;
  const taxaConfirmacao = consultas.length > 0
    ? Math.round((confirmadas / consultas.length) * 100)
    : 0;

  const stats = [
    {
      label: "Consultas Hoje",
      valor: consultasHoje.length,
      icone: CalendarDays,
      cor: "#1B2B5E",
      fundo: "#EEF1FA",
    },
    {
      label: "Total Pacientes",
      valor: pacientes.length,
      icone: Users,
      cor: "#2DD4BF",
      fundo: "#E8FAF8",
    },
    {
      label: "Médicos Ativos",
      valor: medicosAtivos,
      icone: Stethoscope,
      cor: "#1B2B5E",
      fundo: "#EEF1FA",
    },
    {
      label: "Taxa de Confirmação",
      valor: `${taxaConfirmacao}%`,
      icone: TrendingUp,
      cor: "#2DD4BF",
      fundo: "#E8FAF8",
    },
  ];

  const estadosResumo = [
    { label: "Confirmadas", valor: confirmadas, icone: CheckCircle2, cor: "#16a34a" },
    { label: "Pendentes", valor: pendentes, icone: AlertCircle, cor: "#d97706" },
    { label: "Canceladas", valor: canceladas, icone: XCircle, cor: "#dc2626" },
  ];

  return (
    <LayoutPrincipal titulo="Painel">
      {/* Alertas de cancelamento com botão Recuperar Vaga */}
      <AlertaCancelamento canceladas={canceladasHoje} listaEspera={listaEspera} />

      {/* Boas-vindas */}
      <div
        className="rounded-2xl p-6 mb-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1B2B5E 0%, #253d82 100%)" }}
      >
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1">Bom dia,</p>
          <h2 className="text-2xl font-bold mb-1">Clínica Central</h2>
          <p className="text-white/70 text-sm">
            Hoje, {format(new Date(), "d 'de' MMMM 'de' yyyy")} &mdash; {consultasHoje.length} consultas marcadas
            {canceladasHoje.length > 0 && (
              <span className="ml-2 text-amber-300 font-medium">
                · {canceladasHoje.length} cancelada(s)
              </span>
            )}
          </p>
        </div>
        <div
          className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-10"
          style={{ backgroundColor: "#2DD4BF" }}
        />
        <div
          className="absolute -right-4 -bottom-8 w-28 h-28 rounded-full opacity-10"
          style={{ backgroundColor: "#2DD4BF" }}
        />
        <button
          onClick={() => setModalAberto(true)}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
          style={{ backgroundColor: "#2DD4BF" }}
        >
          <Plus className="w-4 h-4" />
          Nova Consulta
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(({ label, valor, icone: Icone, cor, fundo }) => (
          <div key={label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: fundo }}
              >
                <Icone className="w-5 h-5" style={{ color: cor }} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{valor}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Consultas de hoje */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Consultas de Hoje</h3>
            <Link
              href="/consultas"
              className="flex items-center gap-1 text-sm font-medium hover:opacity-80 transition-opacity"
              style={{ color: "#2DD4BF" }}
            >
              Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {consultasHoje.length === 0 ? (
              <p className="px-5 py-8 text-center text-gray-400 text-sm">
                Sem consultas agendadas para hoje.
              </p>
            ) : (
              consultasHoje.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors ${
                    c.estado === "cancelada" ? "opacity-60" : ""
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                    style={{ backgroundColor: "#1B2B5E" }}
                  >
                    {c.pacienteNome.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{c.pacienteNome}</p>
                    <p className="text-xs text-gray-500 truncate">{c.medicoNome}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      {c.hora}
                    </div>
                    {c.tipo === "teleconsulta" && (
                      <Video className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                    )}
                    <EstadoBadge estado={c.estado} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Coluna direita */}
        <div className="space-y-4">
          {/* Lembretes automáticos */}
          <PainelLembretes lembretes={lembretes} />

          {/* Resumo de estados */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Resumo Geral</h3>
            <div className="space-y-3">
              {estadosResumo.map(({ label, valor, icone: Icone, cor }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icone className="w-4 h-4" style={{ color: cor }} />
                    <span className="text-sm text-gray-600">{label}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{valor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Médicos de serviço */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Médicos de Serviço</h3>
              <Link
                href="/medicos"
                className="text-xs hover:opacity-80"
                style={{ color: "#2DD4BF" }}
              >
                Ver todos
              </Link>
            </div>
            <div className="space-y-3">
              {medicos
                .filter((m) => m.ativo)
                .slice(0, 4)
                .map((m) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: "#2DD4BF" }}
                    >
                      {m.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{m.nome}</p>
                      <p className="text-xs text-gray-500 truncate">{m.especialidade}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Link lista de espera */}
          <Link
            href="/lista-espera"
            className="flex items-center justify-between p-4 rounded-2xl border-2 border-dashed border-gray-200 hover:border-gray-300 transition-colors group"
          >
            <div>
              <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                Lista de Espera
              </p>
              <p className="text-xs text-gray-400">
                {listaEspera.filter((e) => e.estado === "aguardando").length} pacientes a aguardar
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
          </Link>
        </div>
      </div>

      {modalAberto && (
        <NovaConsultaModal
          medicos={medicos}
          pacientes={pacientes}
          fechar={() => setModalAberto(false)}
          onGuardar={() => setModalAberto(false)}
        />
      )}
    </LayoutPrincipal>
  );
}
