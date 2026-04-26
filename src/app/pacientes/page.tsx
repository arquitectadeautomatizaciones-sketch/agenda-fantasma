"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Plus,
  User,
  Phone,
  Mail,
  FileText,
  CalendarDays,
  ChevronRight,
} from "lucide-react";
import LayoutPrincipal from "@/components/LayoutPrincipal";
import { getPacientes } from "@/lib/queries";
import { Paciente } from "@/lib/types";

function calcularIdade(dataNascimento: string): number {
  const nasc = new Date(dataNascimento);
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade;
}

function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function Pacientes() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [selecionado, setSelecionado] = useState<Paciente | null>(null);

  useEffect(() => {
    getPacientes().then(setPacientes);
  }, []);

  const filtrados = useMemo(
    () =>
      pacientes.filter(
        (p) =>
          p.nome.toLowerCase().includes(pesquisa.toLowerCase()) ||
          p.email.toLowerCase().includes(pesquisa.toLowerCase()) ||
          p.nif.includes(pesquisa) ||
          p.numeroUtente.includes(pesquisa)
      ),
    [pacientes, pesquisa]
  );

  return (
    <LayoutPrincipal titulo="Pacientes">
      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Pesquisar por nome, NIF ou nº utente..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
          />
        </div>
        <button
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all flex-shrink-0"
          style={{ backgroundColor: "#2DD4BF" }}
        >
          <Plus className="w-4 h-4" />
          Novo Paciente
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista */}
        <div className={`space-y-3 ${selecionado ? "lg:col-span-2" : "lg:col-span-3"}`}>
          {filtrados.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
              <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">Nenhum paciente encontrado</p>
            </div>
          ) : (
            filtrados.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelecionado(selecionado?.id === p.id ? null : p)}
                className={`w-full text-left bg-white rounded-2xl border transition-all p-4 hover:shadow-md ${
                  selecionado?.id === p.id
                    ? "border-2 shadow-sm"
                    : "border-gray-100"
                }`}
                style={
                  selecionado?.id === p.id
                    ? { borderColor: "#2DD4BF" }
                    : {}
                }
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ backgroundColor: "#1B2B5E" }}
                  >
                    {p.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{p.nome}</p>
                    <p className="text-sm text-gray-500">
                      {calcularIdade(p.dataNascimento)} anos &bull; Nº Utente: {p.numeroUtente}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="hidden sm:inline-flex items-center gap-1 text-xs text-gray-400">
                      <FileText className="w-3.5 h-3.5" />
                      {p.historico} consulta(s)
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-gray-400"
                      style={selecionado?.id === p.id ? { color: "#2DD4BF" } : {}}
                    />
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Detalhe */}
        {selecionado && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm sticky top-24">
              {/* Cabeçalho do paciente */}
              <div
                className="p-5 rounded-t-2xl text-white"
                style={{ background: "linear-gradient(135deg, #1B2B5E 0%, #253d82 100%)" }}
              >
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold text-xl mb-3">
                  {selecionado.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <h3 className="font-bold text-lg leading-tight">{selecionado.nome}</h3>
                <p className="text-white/70 text-sm mt-0.5">
                  {calcularIdade(selecionado.dataNascimento)} anos
                </p>
              </div>

              {/* Dados */}
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                    Contacto
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4 flex-shrink-0" style={{ color: "#2DD4BF" }} />
                      {selecionado.telefone}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4 flex-shrink-0" style={{ color: "#2DD4BF" }} />
                      <span className="truncate">{selecionado.email}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                    Dados Clínicos
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-start justify-between text-sm">
                      <span className="text-gray-500">Data de Nasc.</span>
                      <span className="text-gray-900 font-medium">
                        {formatarData(selecionado.dataNascimento)}
                      </span>
                    </div>
                    <div className="flex items-start justify-between text-sm">
                      <span className="text-gray-500">NIF</span>
                      <span className="text-gray-900 font-medium">{selecionado.nif}</span>
                    </div>
                    <div className="flex items-start justify-between text-sm">
                      <span className="text-gray-500">Nº Utente SNS</span>
                      <span className="text-gray-900 font-medium">{selecionado.numeroUtente}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                    Morada
                  </p>
                  <p className="text-sm text-gray-600">{selecionado.morada}</p>
                </div>

                <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-3">
                  <CalendarDays className="w-4 h-4" style={{ color: "#2DD4BF" }} />
                  <div>
                    <p className="text-xs text-gray-500">Histórico</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selecionado.historico} consultas
                    </p>
                  </div>
                </div>

                <button
                  className="w-full py-2.5 rounded-xl text-sm font-medium text-white hover:opacity-90 transition-all"
                  style={{ backgroundColor: "#2DD4BF" }}
                >
                  Marcar Consulta
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </LayoutPrincipal>
  );
}
