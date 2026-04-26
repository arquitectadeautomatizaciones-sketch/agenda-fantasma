import { supabase } from "./supabase";
import type { Consulta, EntradaListaEspera, EstadoEspera, Medico, Paciente } from "./types";

function mapMedico(row: Record<string, unknown>): Medico {
  return {
    id: row.id as string,
    nome: row.nome as string,
    especialidade: row.especialidade as string,
    email: row.email as string,
    telefone: row.telefone as string,
    avatar: row.avatar as string,
    ativo: row.ativo as boolean,
  };
}

function mapPaciente(row: Record<string, unknown>): Paciente {
  return {
    id: row.id as string,
    nome: row.nome as string,
    dataNascimento: row.data_nascimento as string,
    email: row.email as string,
    telefone: row.telefone as string,
    nif: row.nif as string,
    numeroUtente: row.numero_utente as string,
    morada: row.morada as string,
    historico: row.historico as number,
  };
}

function mapConsulta(row: Record<string, unknown>): Consulta {
  return {
    id: row.id as string,
    pacienteId: row.paciente_id as string,
    pacienteNome: row.paciente_nome as string,
    medicoId: row.medico_id as string,
    medicoNome: row.medico_nome as string,
    especialidade: row.especialidade as string,
    data: row.data as string,
    hora: row.hora as string,
    duracao: row.duracao as number,
    estado: row.estado as Consulta["estado"],
    notas: row.notas as string,
    tipo: row.tipo as Consulta["tipo"],
  };
}

function mapListaEspera(row: Record<string, unknown>): EntradaListaEspera {
  return {
    id: row.id as string,
    pacienteNome: row.paciente_nome as string,
    telefone: row.telefone as string,
    email: row.email as string,
    especialidade: row.especialidade as string,
    medicoPreferidoId: (row.medico_preferido_id as string) ?? null,
    dataInscricao: row.data_inscricao as string,
    prioridade: row.prioridade as EntradaListaEspera["prioridade"],
    estado: row.estado as EntradaListaEspera["estado"],
    notas: row.notas as string,
  };
}

export async function getMedicos(): Promise<Medico[]> {
  const { data, error } = await supabase.from("medicos").select("*").order("nome");
  if (error) throw error;
  return (data ?? []).map(mapMedico);
}

export async function getPacientes(): Promise<Paciente[]> {
  const { data, error } = await supabase.from("pacientes").select("*").order("nome");
  if (error) throw error;
  return (data ?? []).map(mapPaciente);
}

export async function getConsultas(): Promise<Consulta[]> {
  const { data, error } = await supabase
    .from("consultas")
    .select("*")
    .order("data")
    .order("hora");
  if (error) throw error;
  return (data ?? []).map(mapConsulta);
}

export async function getListaEspera(): Promise<EntradaListaEspera[]> {
  const { data, error } = await supabase
    .from("lista_espera")
    .select("*")
    .order("data_inscricao", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapListaEspera);
}

export async function inserirConsulta(
  c: Omit<Consulta, "id">,
  id: string
): Promise<Consulta> {
  const { data, error } = await supabase
    .from("consultas")
    .insert({
      id,
      paciente_id: c.pacienteId,
      paciente_nome: c.pacienteNome,
      medico_id: c.medicoId,
      medico_nome: c.medicoNome,
      especialidade: c.especialidade,
      data: c.data,
      hora: c.hora,
      duracao: c.duracao,
      estado: c.estado,
      notas: c.notas,
      tipo: c.tipo,
    })
    .select()
    .single();
  if (error) throw error;
  return mapConsulta(data as Record<string, unknown>);
}

export async function inserirListaEspera(
  e: Omit<EntradaListaEspera, "id">,
  id: string
): Promise<EntradaListaEspera> {
  const { data, error } = await supabase
    .from("lista_espera")
    .insert({
      id,
      paciente_nome: e.pacienteNome,
      telefone: e.telefone,
      email: e.email,
      especialidade: e.especialidade,
      medico_preferido_id: e.medicoPreferidoId,
      data_inscricao: e.dataInscricao,
      prioridade: e.prioridade,
      estado: e.estado,
      notas: e.notas,
    })
    .select()
    .single();
  if (error) throw error;
  return mapListaEspera(data as Record<string, unknown>);
}

export async function atualizarEstadoEspera(
  id: string,
  estado: EstadoEspera
): Promise<void> {
  const { error } = await supabase
    .from("lista_espera")
    .update({ estado })
    .eq("id", id);
  if (error) throw error;
}

export async function removerDaListaEspera(id: string): Promise<void> {
  const { error } = await supabase.from("lista_espera").delete().eq("id", id);
  if (error) throw error;
}
