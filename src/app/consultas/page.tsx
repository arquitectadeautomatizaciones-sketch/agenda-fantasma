"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Plus,
  Search,
  Clock,
  Video,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import LayoutPrincipal from "@/components/LayoutPrincipal";
import EstadoBadge from "@/components/EstadoBadge";
import NovaConsultaModal from "@/components/NovaConsultaModal";
import { getConsultas, getMedicos, getPacientes, inserirConsulta } from "@/lib/queries";
import { Consulta, EstadoConsulta, Medico, Paciente } from "@/lib/types";
import { format, addDays, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";

const hoje = new Date();

type Filtro = "todas" | EstadoConsulta;

export default function Consultas() {
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [dataAtual, setDataAtual] = useState(hoje);
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<Filtro>("todas");

  useEffect(() => {
    Promise.all([getConsultas(), getMedicos(), getPacientes()]).then(
      ([c, m, p]) => {
        setConsultas(c);
        setMedicos(m);
        setPacientes(p);
      }
    );
  }, []);

  const dataFormatada = format(dataAtual, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR });
  const dataISO = format(dataAtual, "yyyy-MM-dd");

  const filtradas = useMemo(() => {
    return consultas.filter((c) => {
      const matchData = c.data === dataISO;
      const matchPesquisa =
        pesquisa === "" ||
        c.pacienteNome.toLowerCase().includes(pesquisa.toLowerCase()) ||
        c.medicoNome.toLowerCase().includes(pesquisa.toLowerCase());
      const matchEstado = filtroEstado === "todas" || c.estado === filtroEstado;
      return matchData && matchPesquisa && matchEstado;
    });
  }, [consultas, dataISO, pesquisa, filtroEstado]);

  const adicionarConsulta = async (dados: {
    pacienteId: string;
    medicoId: string;
    data: string;
    hora: string;
    tipo: "presencial" | "teleconsulta";
    notas: string;
  }) => {
    const medico = medicos.find((m) => m.id === dados.medicoId);
    const paciente = pacientes.find((p) => p.id === dados.pacienteId);
    const id = `c${Date.now()}`;
    const novaLocal: Consulta = {
      id,
      pacienteId: dados.pacienteId,
      pacienteNome: paciente?.nome ?? "",
      medicoId: dados.medicoId,
      medicoNome: medico?.nome ?? "",
      especialidade: medico?.especialidade ?? "",
      data: dados.data,
      hora: dados.hora,
      duracao: 30,
      estado: "pendente",
      notas: dados.notas,
      tipo: dados.tipo,
    };
    setConsultas((prev) => [...prev, novaLocal]);
    try {
      await inserirConsulta(novaLocal, id);
    } catch {
      setConsultas((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const filtrosBotoes: { valor: Filtro; label: string }[] = [
    { valor: "todas", label: "Todas" },
    { valor: "confirmada", label: "Confirmadas" },
    { valor: "pendente", label: "Pendentes" },
    { valor: "cancelada", label: "Canceladas" },
    { valor: "concluida", label: "Concluídas" },
  ];

  return (
    <LayoutPrincipal titulo="Consultas">
      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-xs">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Pesquisar consultas..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filtrosBotoes.map(({ valor, label }) => (
            <button
              key={valor}
              onClick={() => setFiltroEstado(valor)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                filtroEstado === valor
                  ? "text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
              style={filtroEstado === valor ? { backgroundColor: "#1B2B5E" } : {}}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setModalAberto(true)}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90 flex-shrink-0"
          style={{ backgroundColor: "#2DD4BF" }}
        >
          <Plus className="w-4 h-4" />
          Nova Consulta
        </button>
      </div>

      {/* Navegação de data */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center justify-between px-5 py-4">
          <button
            onClick={() => setDataAtual((d) => subDays(d, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            style={{ color: "#1B2B5E" }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-center">
            <CalendarDays className="w-5 h-5" style={{ color: "#2DD4BF" }} />
            <div>
              <p className="font-semibold text-gray-900 capitalize">{dataFormatada}</p>
              <p className="text-xs text-gray-500">{filtradas.length} consulta(s)</p>
            </div>
          </div>
          <button
            onClick={() => setDataAtual((d) => addDays(d, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            style={{ color: "#1B2B5E" }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Lista de consultas */}
      <div className="space-y-3">
        {filtradas.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-16 text-center">
            <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Sem consultas para este dia</p>
            <p className="text-gray-400 text-sm mt-1">
              Altere a data ou crie uma nova consulta
            </p>
          </div>
        ) : (
          filtradas
            .sort((a, b) => a.hora.localeCompare(b.hora))
            .map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  {/* Hora */}
                  <div
                    className="text-center rounded-xl px-3 py-2 flex-shrink-0"
                    style={{ backgroundColor: "#EEF1FA" }}
                  >
                    <p className="text-xs text-gray-500">Hora</p>
                    <p className="font-bold text-sm" style={{ color: "#1B2B5E" }}>
                      {c.hora}
                    </p>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <p className="font-semibold text-gray-900">{c.pacienteNome}</p>
                        <p className="text-sm text-gray-500">{c.medicoNome}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{c.especialidade}</p>
                      </div>
                      <EstadoBadge estado={c.estado} />
                    </div>

                    {c.notas && (
                      <p className="text-sm text-gray-500 mt-2 bg-gray-50 rounded-lg px-3 py-2">
                        {c.notas}
                      </p>
                    )}

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        {c.duracao} min
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        {c.tipo === "teleconsulta" ? (
                          <>
                            <Video className="w-3.5 h-3.5" style={{ color: "#2DD4BF" }} />
                            <span style={{ color: "#2DD4BF" }}>Teleconsulta</span>
                          </>
                        ) : (
                          <span>Presencial</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
        )}
      </div>

      {modalAberto && (
        <NovaConsultaModal
          medicos={medicos}
          pacientes={pacientes}
          fechar={() => setModalAberto(false)}
          onGuardar={(dados) => {
            adicionarConsulta(dados);
            setModalAberto(false);
          }}
        />
      )}
    </LayoutPrincipal>
  );
}
