"use client";

import { useState } from "react";
import {
  Ghost,
  CalendarDays,
  Stethoscope,
  User,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Video,
  MapPin,
  Loader2,
} from "lucide-react";
import { medicos, horariosDisponiveis } from "@/lib/dados";
import { addDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";

const clinica = {
  nome: "Clínica Central",
  morada: "Av. da Liberdade, 100, 1250-145 Lisboa",
  telefone: "+351 210 000 000",
  email: "geral@clinicacentral.pt",
};

const especialidades = [
  "Medicina Geral e Familiar",
  "Cardiologia",
  "Pediatria",
  "Dermatologia",
];

// Simula slots já ocupados
const ocupados: Record<string, string[]> = {
  "2026-04-25": ["09:00", "10:30", "11:00", "14:00"],
  "2026-04-26": ["09:30", "10:00"],
  "2026-04-28": ["09:00"],
};

type Passo = 1 | 2 | 3 | 4;

interface DadosPaciente {
  nome: string;
  telefone: string;
  email: string;
  nif: string;
  tipo: "presencial" | "teleconsulta";
  notas: string;
}

export default function BookingPublico() {
  const [passo, setPasso] = useState<Passo>(1);
  const [especialidade, setEspecialidade] = useState("");
  const [medicoId, setMedicoId] = useState("");
  const [dataBase] = useState(new Date("2026-04-25"));
  const [dataSelec, setDataSelec] = useState("");
  const [hora, setHora] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [dados, setDados] = useState<DadosPaciente>({
    nome: "",
    telefone: "",
    email: "",
    nif: "",
    tipo: "presencial",
    notas: "",
  });

  const medicosFiltrados = medicos.filter(
    (m) => m.ativo && m.especialidade === especialidade
  );

  const diasDisponiveis = Array.from({ length: 14 }, (_, i) => addDays(dataBase, i));

  const slotsDisp = (data: string) =>
    horariosDisponiveis.filter((h) => !(ocupados[data] ?? []).includes(h));

  const medicoSel = medicos.find((m) => m.id === medicoId);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    await new Promise((r) => setTimeout(r, 1800));
    setPasso(4);
    setEnviando(false);
  };

  const reiniciar = () => {
    setPasso(1);
    setEspecialidade("");
    setMedicoId("");
    setDataSelec("");
    setHora("");
    setDados({ nome: "", telefone: "", email: "", nif: "", tipo: "presencial", notas: "" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header público */}
      <header style={{ backgroundColor: "#1B2B5E" }} className="px-4 py-4 shadow-lg">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#2DD4BF" }}
          >
            <Ghost className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Agenda Fantasma</p>
            <p className="text-white/60 text-xs">{clinica.nome}</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {passo < 4 && (
          <>
            {/* Progresso */}
            <div className="flex items-center gap-2 mb-8">
              {([1, 2, 3] as const).map((p) => (
                <div key={p} className="flex items-center gap-2 flex-1 last:flex-none">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all flex-shrink-0 ${
                      passo === p
                        ? "text-white scale-110"
                        : passo > p
                        ? "text-white"
                        : "bg-gray-200 text-gray-400"
                    }`}
                    style={passo >= p ? { backgroundColor: passo === p ? "#1B2B5E" : "#2DD4BF" } : {}}
                  >
                    {passo > p ? <CheckCircle2 className="w-4 h-4" /> : p}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${passo === p ? "text-gray-900" : "text-gray-400"}`}>
                    {p === 1 ? "Especialidade" : p === 2 ? "Data e Hora" : "Os seus dados"}
                  </span>
                  {p < 3 && (
                    <div className="flex-1 h-0.5 rounded-full" style={{ backgroundColor: passo > p ? "#2DD4BF" : "#e5e7eb" }} />
                  )}
                </div>
              ))}
            </div>

            {/* Info clínica */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex flex-col sm:flex-row gap-3">
              <div className="flex items-start gap-2 flex-1">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-500">{clinica.morada}</p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <p className="text-sm text-gray-500">{clinica.telefone}</p>
              </div>
            </div>
          </>
        )}

        {/* ───── Passo 1: Especialidade e Médico ───── */}
        {passo === 1 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Marcar consulta</h2>
            <p className="text-sm text-gray-500 mb-6">Escolha a especialidade e o médico pretendido.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <span className="flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                    Especialidade
                  </span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {especialidades.map((e) => (
                    <button
                      key={e}
                      onClick={() => { setEspecialidade(e); setMedicoId(""); }}
                      className={`text-left px-4 py-3 rounded-xl border-2 text-sm transition-all ${
                        especialidade === e
                          ? "text-white"
                          : "border-gray-200 text-gray-700 hover:border-gray-300"
                      }`}
                      style={especialidade === e ? { backgroundColor: "#1B2B5E", borderColor: "#1B2B5E" } : {}}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {especialidade && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Médico
                    </span>
                  </label>
                  {medicosFiltrados.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">
                      Sem médicos disponíveis para esta especialidade.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {medicosFiltrados.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setMedicoId(m.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                            medicoId === m.id
                              ? "text-white"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          style={medicoId === m.id ? { backgroundColor: "#1B2B5E", borderColor: "#1B2B5E" } : {}}
                        >
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ backgroundColor: medicoId === m.id ? "#2DD4BF" : "#2DD4BF" }}
                          >
                            {m.avatar}
                          </div>
                          <div className="text-left">
                            <p className={`text-sm font-medium ${medicoId === m.id ? "text-white" : "text-gray-900"}`}>
                              {m.nome}
                            </p>
                            <p className={`text-xs ${medicoId === m.id ? "text-white/70" : "text-gray-400"}`}>
                              {m.especialidade}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setPasso(2)}
              disabled={!especialidade || !medicoId}
              className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
              style={{ backgroundColor: "#2DD4BF" }}
            >
              Continuar <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ───── Passo 2: Data e Hora ───── */}
        {passo === 2 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <button onClick={() => setPasso(1)} className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mb-4">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Escolha a data</h2>
            <p className="text-sm text-gray-500 mb-6">
              {medicoSel?.nome} · {especialidade}
            </p>

            {/* Calendário simples — 14 dias */}
            <div className="grid grid-cols-7 gap-1 mb-6">
              {diasDisponiveis.map((dia) => {
                const iso = format(dia, "yyyy-MM-dd");
                const label = format(dia, "d", { locale: ptBR });
                const diaSem = format(dia, "EEE", { locale: ptBR });
                const slots = slotsDisp(iso).length;
                const sel = dataSelec === iso;
                return (
                  <button
                    key={iso}
                    onClick={() => { setDataSelec(iso); setHora(""); }}
                    className={`flex flex-col items-center py-2 px-1 rounded-xl text-xs transition-all ${
                      sel
                        ? "text-white"
                        : slots === 0
                        ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                        : "hover:bg-gray-100 text-gray-700"
                    }`}
                    style={sel ? { backgroundColor: "#1B2B5E" } : {}}
                    disabled={slots === 0}
                  >
                    <span className={`font-medium ${sel ? "text-white/70" : "text-gray-400"}`}>
                      {diaSem.slice(0, 3)}
                    </span>
                    <span className="font-bold text-sm">{label}</span>
                    {slots > 0 && !sel && (
                      <span className="w-1 h-1 rounded-full mt-0.5" style={{ backgroundColor: "#2DD4BF" }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Slots de hora */}
            {dataSelec && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                  Horários disponíveis a {format(new Date(dataSelec), "d 'de' MMMM", { locale: ptBR })}
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {horariosDisponiveis.map((h) => {
                    const livre = !(ocupados[dataSelec] ?? []).includes(h);
                    return (
                      <button
                        key={h}
                        onClick={() => livre && setHora(h)}
                        disabled={!livre}
                        className={`py-2 rounded-xl text-xs font-medium transition-all ${
                          hora === h
                            ? "text-white"
                            : !livre
                            ? "bg-gray-100 text-gray-300 cursor-not-allowed line-through"
                            : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                        }`}
                        style={hora === h ? { backgroundColor: "#2DD4BF" } : {}}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={() => setPasso(3)}
              disabled={!dataSelec || !hora}
              className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
              style={{ backgroundColor: "#2DD4BF" }}
            >
              Continuar <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ───── Passo 3: Dados do paciente ───── */}
        {passo === 3 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <button onClick={() => setPasso(2)} className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mb-4">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Os seus dados</h2>
            <p className="text-sm text-gray-500 mb-6">
              {medicoSel?.nome} · {format(new Date(dataSelec), "d 'de' MMMM", { locale: ptBR })} às {hora}
            </p>

            {/* Tipo */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {(["presencial", "teleconsulta"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDados((p) => ({ ...p, tipo: t }))}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    dados.tipo === t ? "text-white" : "border-gray-200 text-gray-600"
                  }`}
                  style={dados.tipo === t ? { backgroundColor: "#1B2B5E", borderColor: "#1B2B5E" } : {}}
                >
                  {t === "teleconsulta" ? <Video className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  {t === "presencial" ? "Presencial" : "Teleconsulta"}
                </button>
              ))}
            </div>

            <form onSubmit={confirmar} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                    Nome completo *
                  </span>
                </label>
                <input
                  required
                  type="text"
                  value={dados.nome}
                  onChange={(e) => setDados((p) => ({ ...p, nome: e.target.value }))}
                  placeholder="O seu nome completo"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Telemóvel *
                    </span>
                  </label>
                  <input
                    required
                    type="tel"
                    value={dados.telefone}
                    onChange={(e) => setDados((p) => ({ ...p, telefone: e.target.value }))}
                    placeholder="+351 9xx xxx xxx"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                      Email *
                    </span>
                  </label>
                  <input
                    required
                    type="email"
                    value={dados.email}
                    onChange={(e) => setDados((p) => ({ ...p, email: e.target.value }))}
                    placeholder="email@exemplo.pt"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">NIF (opcional)</label>
                <input
                  type="text"
                  value={dados.nif}
                  onChange={(e) => setDados((p) => ({ ...p, nif: e.target.value }))}
                  placeholder="123 456 789"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Motivo da consulta (opcional)
                </label>
                <textarea
                  value={dados.notas}
                  onChange={(e) => setDados((p) => ({ ...p, notas: e.target.value }))}
                  rows={2}
                  placeholder="Descreva brevemente o motivo da sua consulta..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 resize-none"
                />
              </div>

              <p className="text-xs text-gray-400">
                Ao submeter, aceita que os seus dados sejam tratados de acordo com a nossa Política de Privacidade (RGPD).
              </p>

              <button
                type="submit"
                disabled={enviando}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-70 hover:opacity-90"
                style={{ backgroundColor: "#1B2B5E" }}
              >
                {enviando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    A confirmar...
                  </>
                ) : (
                  <>
                    <CalendarDays className="w-4 h-4" />
                    Confirmar Marcação
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* ───── Passo 4: Confirmação ───── */}
        {passo === 4 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
              style={{ backgroundColor: "#E8FAF8" }}
            >
              <CheckCircle2 className="w-10 h-10" style={{ color: "#2DD4BF" }} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Marcação confirmada!</h2>
            <p className="text-gray-500 mb-6">
              Receberá uma confirmação por email e WhatsApp em breve.
            </p>

            <div className="bg-gray-50 rounded-2xl p-5 text-left space-y-3 mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Paciente</span>
                <span className="font-medium text-gray-900">{dados.nome}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Médico</span>
                <span className="font-medium text-gray-900">{medicoSel?.nome}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Especialidade</span>
                <span className="font-medium text-gray-900">{especialidade}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Data</span>
                <span className="font-medium text-gray-900">
                  {format(new Date(dataSelec), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Hora</span>
                <span className="font-medium text-gray-900">{hora}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Tipo</span>
                <span className="font-medium text-gray-900 capitalize">{dados.tipo}</span>
              </div>
            </div>

            <div className="space-y-2">
              <a
                href={`tel:${clinica.telefone.replace(/\s/g, "")}`}
                className="block w-full py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Contactar a clínica
              </a>
              <button
                onClick={reiniciar}
                className="w-full py-3 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all"
                style={{ backgroundColor: "#2DD4BF" }}
              >
                Fazer outra marcação
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer público */}
      <footer className="text-center py-6 text-xs text-gray-400">
        {clinica.nome} &bull; {clinica.email} &bull; {clinica.telefone}
        <br />
        Powered by <span className="font-medium" style={{ color: "#1B2B5E" }}>Agenda Fantasma</span>
      </footer>
    </div>
  );
}
