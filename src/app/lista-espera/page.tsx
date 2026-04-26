"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Clock,
  Plus,
  Search,
  MessageCircle,
  Phone,
  Mail,
  CheckCircle2,
  Stethoscope,
  AlertTriangle,
  X,
  User,
} from "lucide-react";
import LayoutPrincipal from "@/components/LayoutPrincipal";
import WhatsAppMassModal from "@/components/WhatsAppMassModal";
import {
  getListaEspera,
  getMedicos,
  inserirListaEspera,
  atualizarEstadoEspera,
  removerDaListaEspera,
} from "@/lib/queries";
import { EntradaListaEspera, EstadoEspera, Medico } from "@/lib/types";
import { format } from "date-fns";

const labelEstado: Record<EstadoEspera, { label: string; classes: string }> = {
  aguardando: { label: "A aguardar", classes: "bg-amber-100 text-amber-700" },
  contactado: { label: "Contactado", classes: "bg-blue-100 text-blue-700" },
  agendado: { label: "Agendado", classes: "bg-green-100 text-green-700" },
};

interface NovaEntradaForm {
  pacienteNome: string;
  telefone: string;
  email: string;
  especialidade: string;
  medicoPreferidoId: string;
  prioridade: "urgente" | "normal";
  notas: string;
}

const especialidades = [
  "Medicina Geral e Familiar",
  "Cardiologia",
  "Pediatria",
  "Ortopedia",
  "Dermatologia",
];

export default function ListaEspera() {
  const [entradas, setEntradas] = useState<EntradaListaEspera[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEsp, setFiltroEsp] = useState("todas");
  const [filtroEstado, setFiltroEstado] = useState<EstadoEspera | "todos">("todos");
  const [modalWhatsApp, setModalWhatsApp] = useState(false);
  const [modalNova, setModalNova] = useState(false);
  const [form, setForm] = useState<NovaEntradaForm>({
    pacienteNome: "",
    telefone: "",
    email: "",
    especialidade: "",
    medicoPreferidoId: "",
    prioridade: "normal",
    notas: "",
  });

  useEffect(() => {
    Promise.all([getListaEspera(), getMedicos()]).then(([e, m]) => {
      setEntradas(e);
      setMedicos(m);
    });
  }, []);

  const filtradas = useMemo(() => {
    return entradas.filter((e) => {
      const matchPesquisa =
        pesquisa === "" ||
        e.pacienteNome.toLowerCase().includes(pesquisa.toLowerCase()) ||
        e.telefone.includes(pesquisa);
      const matchEsp = filtroEsp === "todas" || e.especialidade === filtroEsp;
      const matchEstado = filtroEstado === "todos" || e.estado === filtroEstado;
      return matchPesquisa && matchEsp && matchEstado;
    });
  }, [entradas, pesquisa, filtroEsp, filtroEstado]);

  const aguardando = entradas.filter((e) => e.estado === "aguardando");
  const urgentes = aguardando.filter((e) => e.prioridade === "urgente");

  const atualizarEstado = async (id: string, novoEstado: EstadoEspera) => {
    setEntradas((prev) =>
      prev.map((e) => (e.id === id ? { ...e, estado: novoEstado } : e))
    );
    try {
      await atualizarEstadoEspera(id, novoEstado);
    } catch {
      const original = entradas.find((e) => e.id === id);
      if (original) {
        setEntradas((prev) =>
          prev.map((e) => (e.id === id ? original : e))
        );
      }
    }
  };

  const remover = async (id: string) => {
    const original = entradas.find((e) => e.id === id);
    setEntradas((prev) => prev.filter((e) => e.id !== id));
    try {
      await removerDaListaEspera(id);
    } catch {
      if (original) setEntradas((prev) => [...prev, original]);
    }
  };

  const adicionarEntrada = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const id = `e${Date.now()}`;
    const nova: EntradaListaEspera = {
      id,
      pacienteNome: form.pacienteNome,
      telefone: form.telefone,
      email: form.email,
      especialidade: form.especialidade,
      medicoPreferidoId: form.medicoPreferidoId || null,
      dataInscricao: format(new Date(), "yyyy-MM-dd"),
      prioridade: form.prioridade,
      estado: "aguardando",
      notas: form.notas,
    };
    setEntradas((prev) => [nova, ...prev]);
    setModalNova(false);
    setForm({
      pacienteNome: "",
      telefone: "",
      email: "",
      especialidade: "",
      medicoPreferidoId: "",
      prioridade: "normal",
      notas: "",
    });
    try {
      await inserirListaEspera(nova, id);
    } catch {
      setEntradas((prev) => prev.filter((e) => e.id !== id));
    }
  };

  return (
    <LayoutPrincipal titulo="Lista de Espera">
      {/* Resumo topo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total em espera", valor: aguardando.length, cor: "#1B2B5E", fundo: "#EEF1FA" },
          { label: "Urgentes", valor: urgentes.length, cor: "#dc2626", fundo: "#fef2f2" },
          { label: "Contactados", valor: entradas.filter((e) => e.estado === "contactado").length, cor: "#3b82f6", fundo: "#eff6ff" },
          { label: "Agendados", valor: entradas.filter((e) => e.estado === "agendado").length, cor: "#16a34a", fundo: "#f0fdf4" },
        ].map(({ label, valor, cor, fundo }) => (
          <div key={label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <p className="text-2xl font-bold" style={{ color: cor }}>{valor}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            <div className="mt-2 h-1 rounded-full w-full" style={{ backgroundColor: fundo }}>
              <div className="h-1 rounded-full w-3/4" style={{ backgroundColor: cor, opacity: 0.4 }} />
            </div>
          </div>
        ))}
      </div>

      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-xs">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Pesquisar..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
          />
        </div>

        <select
          value={filtroEsp}
          onChange={(e) => setFiltroEsp(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 focus:outline-none"
        >
          <option value="todas">Todas as especialidades</option>
          {especialidades.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value as EstadoEspera | "todos")}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 focus:outline-none"
        >
          <option value="todos">Todos os estados</option>
          <option value="aguardando">A aguardar</option>
          <option value="contactado">Contactados</option>
          <option value="agendado">Agendados</option>
        </select>

        <div className="flex gap-2 ml-auto">
          <button
            onClick={() => setModalWhatsApp(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-green-500 hover:bg-green-600 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Massivo
          </button>
          <button
            onClick={() => setModalNova(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all"
            style={{ backgroundColor: "#1B2B5E" }}
          >
            <Plus className="w-4 h-4" />
            Adicionar
          </button>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3">
                  Paciente
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-3 hidden md:table-cell">
                  Especialidade
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-3 hidden lg:table-cell">
                  Contacto
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-3 hidden sm:table-cell">
                  Prioridade
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-3">
                  Estado
                </th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-sm">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    Nenhum paciente encontrado
                  </td>
                </tr>
              ) : (
                filtradas.map((e) => {
                  const medico = medicos.find((m) => m.id === e.medicoPreferidoId);
                  const { label, classes } = labelEstado[e.estado];
                  return (
                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ backgroundColor: e.prioridade === "urgente" ? "#dc2626" : "#1B2B5E" }}
                          >
                            {e.pacienteNome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{e.pacienteNome}</p>
                            <p className="text-xs text-gray-400">Desde {e.dataInscricao}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 hidden md:table-cell">
                        <div className="flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-sm text-gray-700">{e.especialidade}</span>
                        </div>
                        {medico && (
                          <p className="text-xs text-gray-400 mt-0.5">{medico.nome}</p>
                        )}
                      </td>
                      <td className="px-3 py-3.5 hidden lg:table-cell">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Phone className="w-3 h-3 text-gray-400" />
                            {e.telefone}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Mail className="w-3 h-3" />
                            {e.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 hidden sm:table-cell">
                        {e.prioridade === "urgente" ? (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">
                            <AlertTriangle className="w-3 h-3" />
                            Urgente
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Normal</span>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <select
                          value={e.estado}
                          onChange={(ev) => atualizarEstado(e.id, ev.target.value as EstadoEspera)}
                          className={`text-xs font-medium px-2 py-1 rounded-full border-0 focus:outline-none focus:ring-1 ${classes}`}
                        >
                          <option value="aguardando">A aguardar</option>
                          <option value="contactado">Contactado</option>
                          <option value="agendado">Agendado</option>
                        </select>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-1">
                          <a
                            href={`https://wa.me/${e.telefone.replace(/\s/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg hover:bg-green-50 transition-colors text-green-500"
                            title="Enviar WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => remover(e.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-gray-300 hover:text-red-400"
                            title="Remover da lista"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal WhatsApp massivo */}
      {modalWhatsApp && (
        <WhatsAppMassModal
          consulta={{
            especialidade: filtroEsp !== "todas" ? filtroEsp : "todas as especialidades",
            medicoNome: "qualquer médico disponível",
            data: format(new Date(), "yyyy-MM-dd"),
            hora: "a definir",
          }}
          candidatos={aguardando}
          fechar={() => setModalWhatsApp(false)}
        />
      )}

      {/* Modal nova entrada */}
      {modalNova && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#1B2B5E" }}>
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <h2 className="font-bold text-gray-900">Adicionar à Lista de Espera</h2>
              </div>
              <button onClick={() => setModalNova(false)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={adicionarEntrada} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Nome completo
                    </span>
                  </label>
                  <input
                    required
                    type="text"
                    value={form.pacienteNome}
                    onChange={(e) => setForm((p) => ({ ...p, pacienteNome: e.target.value }))}
                    placeholder="Nome do paciente"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Telefone
                    </span>
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.telefone}
                    onChange={(e) => setForm((p) => ({ ...p, telefone: e.target.value }))}
                    placeholder="+351 9xx xxx xxx"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Email
                    </span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="email@exemplo.pt"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Stethoscope className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Especialidade
                    </span>
                  </label>
                  <select
                    required
                    value={form.especialidade}
                    onChange={(e) => setForm((p) => ({ ...p, especialidade: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2"
                  >
                    <option value="">Selecionar...</option>
                    {especialidades.map((e) => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Prioridade</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["normal", "urgente"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, prioridade: p }))}
                        className={`py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                          form.prioridade === p ? "text-white" : "border-gray-200 text-gray-600"
                        }`}
                        style={
                          form.prioridade === p
                            ? { backgroundColor: p === "urgente" ? "#dc2626" : "#1B2B5E", borderColor: "transparent" }
                            : {}
                        }
                      >
                        {p === "urgente" ? "🔴 Urgente" : "🟢 Normal"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Notas</label>
                  <textarea
                    value={form.notas}
                    onChange={(e) => setForm((p) => ({ ...p, notas: e.target.value }))}
                    rows={2}
                    placeholder="Motivo, observações..."
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModalNova(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white hover:opacity-90"
                  style={{ backgroundColor: "#2DD4BF" }}>
                  <CheckCircle2 className="w-4 h-4 inline mr-1" />
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </LayoutPrincipal>
  );
}
