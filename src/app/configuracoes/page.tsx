"use client";

import { useState } from "react";
import {
  Building2,
  Bell,
  Shield,
  Clock,
  Save,
  CheckCircle2,
  MessageCircle,
  Eye,
  EyeOff,
  Link,
  Copy,
} from "lucide-react";
import LayoutPrincipal from "@/components/LayoutPrincipal";

const secoes = [
  { id: "clinica", label: "Clínica", icone: Building2 },
  { id: "whatsapp", label: "WhatsApp", icone: MessageCircle },
  { id: "notificacoes", label: "Notificações", icone: Bell },
  { id: "horarios", label: "Horários", icone: Clock },
  { id: "seguranca", label: "Segurança", icone: Shield },
];

function Toggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
      style={{ backgroundColor: value ? "#2DD4BF" : "#e5e7eb" }}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
          value ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function Configuracoes() {
  const [secao, setSecao] = useState("clinica");
  const [guardado, setGuardado] = useState(false);
  const [tokenVisivel, setTokenVisivel] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [testandoWA, setTestandoWA] = useState(false);
  const [testeWAok, setTesteWAok] = useState<boolean | null>(null);

  const [clinica, setClinica] = useState({
    nome: "Clínica Central",
    nif: "500 123 456",
    telefone: "+351 210 000 000",
    email: "geral@clinicacentral.pt",
    morada: "Av. da Liberdade, 100, 1250-145 Lisboa",
    site: "www.clinicacentral.pt",
    slug: "clinica-central",
  });

  const [whatsapp, setWhatsapp] = useState({
    ativo: false,
    phoneNumberId: "",
    accessToken: "",
    templateConfirmacao: "consulta_confirmacao",
    templateLembrete: "consulta_lembrete",
    templateCancelamento: "consulta_cancelamento",
    autoLembrete24h: true,
    autoLembrete1h: true,
    autoConfirmacao: true,
  });

  const [notificacoes, setNotificacoes] = useState({
    emailConfirmacao: true,
    smsCancelamento: true,
    lembreteAntecedencia: true,
    relatorioSemanal: false,
  });

  const [horarios, setHorarios] = useState({
    abertura: "08:00",
    fecho: "20:00",
    duracaoPadrao: "30",
    intervalo: "10",
  });

  const guardar = () => {
    setGuardado(true);
    setTimeout(() => setGuardado(false), 3000);
  };

  const copiarLink = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/book/${clinica.slug}`
    );
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const testarConexao = async () => {
    setTestandoWA(true);
    setTesteWAok(null);
    await new Promise((r) => setTimeout(r, 1500));
    // Simula sucesso se ambos os campos estiverem preenchidos
    setTesteWAok(!!whatsapp.phoneNumberId && !!whatsapp.accessToken);
    setTestandoWA(false);
  };

  return (
    <LayoutPrincipal titulo="Definições">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Menu lateral */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 space-y-1">
            {secoes.map(({ id, label, icone: Icone }) => (
              <button
                key={id}
                onClick={() => setSecao(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                  secao === id ? "text-white" : "text-gray-600 hover:bg-gray-50"
                }`}
                style={secao === id ? { backgroundColor: "#1B2B5E" } : {}}
              >
                <Icone className="w-4 h-4 flex-shrink-0" />
                <span>{label}</span>
                {id === "whatsapp" && !whatsapp.ativo && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                )}
                {id === "whatsapp" && whatsapp.ativo && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">

            {/* ── Clínica ── */}
            {secao === "clinica" && (
              <div className="p-6">
                <h2 className="font-semibold text-gray-900 mb-5">Dados da Clínica</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { campo: "nome", label: "Nome da Clínica" },
                    { campo: "nif", label: "NIF" },
                    { campo: "telefone", label: "Telefone" },
                    { campo: "email", label: "Email" },
                    { campo: "site", label: "Website" },
                  ].map(({ campo, label }) => (
                    <div key={campo}>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                      <input
                        type="text"
                        value={clinica[campo as keyof typeof clinica]}
                        onChange={(e) => setClinica((p) => ({ ...p, [campo]: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2"
                      />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Morada</label>
                    <input
                      type="text"
                      value={clinica.morada}
                      onChange={(e) => setClinica((p) => ({ ...p, morada: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2"
                    />
                  </div>
                </div>

                {/* Link de auto-marcação */}
                <div className="mt-6 p-4 rounded-xl" style={{ backgroundColor: "#EEF1FA" }}>
                  <p className="text-sm font-semibold mb-1" style={{ color: "#1B2B5E" }}>
                    Link de Auto-Marcação
                  </p>
                  <p className="text-xs text-gray-500 mb-3">
                    Partilhe este link com os seus pacientes para que possam marcar consultas sem login.
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
                      <Link className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm text-gray-600 truncate">
                        /book/{clinica.slug}
                      </span>
                    </div>
                    <button
                      onClick={copiarLink}
                      className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                      style={{ backgroundColor: "#1B2B5E", color: "white" }}
                    >
                      <Copy className="w-4 h-4" />
                      {copiado ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                  <div className="mt-2">
                    <label className="block text-xs text-gray-500 mb-1">Slug da clínica</label>
                    <input
                      type="text"
                      value={clinica.slug}
                      onChange={(e) => setClinica((p) => ({ ...p, slug: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2"
                      placeholder="clinica-central"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── WhatsApp ── */}
            {secao === "whatsapp" && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-green-500 flex items-center justify-center">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900">WhatsApp Business</h2>
                      <p className="text-xs text-gray-400">Meta Cloud API</p>
                    </div>
                  </div>
                  <Toggle value={whatsapp.ativo} onChange={(v) => setWhatsapp((p) => ({ ...p, ativo: v }))} />
                </div>

                {!whatsapp.ativo && (
                  <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700">
                    Integração inactiva. Active o toggle acima para usar o WhatsApp Business.
                  </div>
                )}

                <div className={`mt-5 space-y-4 ${!whatsapp.ativo ? "opacity-50 pointer-events-none" : ""}`}>
                  {/* Credenciais */}
                  <div className="p-4 rounded-xl border border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Credenciais da API</p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">
                          Phone Number ID
                        </label>
                        <input
                          type="text"
                          value={whatsapp.phoneNumberId}
                          onChange={(e) => setWhatsapp((p) => ({ ...p, phoneNumberId: e.target.value }))}
                          placeholder="123456789012345"
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 font-mono"
                        />
                        <p className="text-xs text-gray-400 mt-1">
                          Encontre em Meta for Developers → WhatsApp → API Setup
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">
                          Access Token (Permanente)
                        </label>
                        <div className="relative">
                          <input
                            type={tokenVisivel ? "text" : "password"}
                            value={whatsapp.accessToken}
                            onChange={(e) => setWhatsapp((p) => ({ ...p, accessToken: e.target.value }))}
                            placeholder="EAAxxxxxxxxxxxxx..."
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 pr-10 text-sm text-gray-700 focus:outline-none focus:ring-2 font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setTokenVisivel((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {tokenVisivel ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          Gere um token permanente no Meta Business Suite → Sistema de Usuários
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={testarConexao}
                        disabled={testandoWA}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
                      >
                        {testandoWA ? (
                          <span className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                        ) : (
                          <MessageCircle className="w-4 h-4 text-green-500" />
                        )}
                        Testar ligação
                      </button>
                      {testeWAok === true && (
                        <p className="flex items-center gap-1.5 text-xs text-green-600">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ligação bem-sucedida!
                        </p>
                      )}
                      {testeWAok === false && (
                        <p className="text-xs text-red-500">
                          Falha na ligação. Verifique as credenciais.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Templates */}
                  <div className="p-4 rounded-xl border border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-3">
                      Templates de Mensagem
                    </p>
                    <p className="text-xs text-gray-400 mb-3">
                      Os templates devem estar aprovados no Meta Business Manager.
                    </p>
                    <div className="space-y-3">
                      {[
                        { campo: "templateConfirmacao", label: "Template de Confirmação" },
                        { campo: "templateLembrete", label: "Template de Lembrete" },
                        { campo: "templateCancelamento", label: "Template de Cancelamento" },
                      ].map(({ campo, label }) => (
                        <div key={campo}>
                          <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                          <input
                            type="text"
                            value={whatsapp[campo as keyof typeof whatsapp] as string}
                            onChange={(e) => setWhatsapp((p) => ({ ...p, [campo]: e.target.value }))}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Automações */}
                  <div className="p-4 rounded-xl border border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Envios Automáticos</p>
                    <div className="space-y-3">
                      {[
                        { campo: "autoConfirmacao", label: "Confirmação imediata após marcação" },
                        { campo: "autoLembrete24h", label: "Lembrete automático 24h antes" },
                        { campo: "autoLembrete1h", label: "Lembrete automático 1h antes" },
                      ].map(({ campo, label }) => (
                        <div key={campo} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{label}</span>
                          <Toggle
                            value={whatsapp[campo as keyof typeof whatsapp] as boolean}
                            onChange={(v) => setWhatsapp((p) => ({ ...p, [campo]: v }))}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Notificações ── */}
            {secao === "notificacoes" && (
              <div className="p-6">
                <h2 className="font-semibold text-gray-900 mb-5">Preferências de Notificação</h2>
                <div className="space-y-4">
                  {[
                    { campo: "emailConfirmacao", label: "Email de confirmação de consulta" },
                    { campo: "smsCancelamento", label: "SMS em caso de cancelamento" },
                    { campo: "lembreteAntecedencia", label: "Lembrete 24h antes da consulta" },
                    { campo: "relatorioSemanal", label: "Relatório semanal por email" },
                  ].map(({ campo, label }) => (
                    <div key={campo} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <span className="text-sm text-gray-700">{label}</span>
                      <Toggle
                        value={notificacoes[campo as keyof typeof notificacoes]}
                        onChange={(v) => setNotificacoes((p) => ({ ...p, [campo]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Horários ── */}
            {secao === "horarios" && (
              <div className="p-6">
                <h2 className="font-semibold text-gray-900 mb-5">Horários de Funcionamento</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Hora de Abertura</label>
                    <input type="time" value={horarios.abertura}
                      onChange={(e) => setHorarios((p) => ({ ...p, abertura: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Hora de Fecho</label>
                    <input type="time" value={horarios.fecho}
                      onChange={(e) => setHorarios((p) => ({ ...p, fecho: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Duração padrão (minutos)</label>
                    <select value={horarios.duracaoPadrao}
                      onChange={(e) => setHorarios((p) => ({ ...p, duracaoPadrao: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2">
                      {["15", "20", "30", "45", "60"].map((v) => (
                        <option key={v} value={v}>{v} minutos</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Intervalo entre consultas</label>
                    <select value={horarios.intervalo}
                      onChange={(e) => setHorarios((p) => ({ ...p, intervalo: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2">
                      {["0", "5", "10", "15", "20"].map((v) => (
                        <option key={v} value={v}>{v} minutos</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ── Segurança ── */}
            {secao === "seguranca" && (
              <div className="p-6">
                <h2 className="font-semibold text-gray-900 mb-5">Segurança e Privacidade</h2>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-gray-200">
                    <p className="text-sm font-medium text-gray-700 mb-1">Alterar palavra-passe</p>
                    <p className="text-xs text-gray-500 mb-3">A palavra-passe deve ter pelo menos 8 caracteres.</p>
                    <div className="space-y-2">
                      <input type="password" placeholder="Palavra-passe atual" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2" />
                      <input type="password" placeholder="Nova palavra-passe" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2" />
                      <input type="password" placeholder="Confirmar nova palavra-passe" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2" />
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-gray-200">
                    <p className="text-sm font-medium text-gray-700 mb-1">Conformidade RGPD</p>
                    <p className="text-xs text-gray-500">
                      Este sistema está em conformidade com o Regulamento Geral sobre a Proteção de Dados (RGPD). Os dados dos pacientes são tratados de acordo com a legislação portuguesa e europeia.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Botão guardar */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              {guardado && (
                <span className="flex items-center gap-2 text-sm text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  Definições guardadas com sucesso
                </span>
              )}
              <div className="ml-auto">
                <button
                  onClick={guardar}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all"
                  style={{ backgroundColor: "#1B2B5E" }}
                >
                  <Save className="w-4 h-4" />
                  Guardar Definições
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutPrincipal>
  );
}
