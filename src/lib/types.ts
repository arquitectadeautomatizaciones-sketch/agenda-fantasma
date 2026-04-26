export type EstadoConsulta = "confirmada" | "pendente" | "cancelada" | "concluida";

export interface Medico {
  id: string;
  nome: string;
  especialidade: string;
  email: string;
  telefone: string;
  avatar: string;
  ativo: boolean;
}

export interface Paciente {
  id: string;
  nome: string;
  dataNascimento: string;
  email: string;
  telefone: string;
  nif: string;
  numeroUtente: string;
  morada: string;
  historico: number;
}

export interface Consulta {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  medicoId: string;
  medicoNome: string;
  especialidade: string;
  data: string;
  hora: string;
  duracao: number;
  estado: EstadoConsulta;
  notas: string;
  tipo: "presencial" | "teleconsulta";
}

export type PrioridadeEspera = "urgente" | "normal";
export type EstadoEspera = "aguardando" | "contactado" | "agendado";

export interface EntradaListaEspera {
  id: string;
  pacienteNome: string;
  telefone: string;
  email: string;
  especialidade: string;
  medicoPreferidoId: string | null;
  dataInscricao: string;
  prioridade: PrioridadeEspera;
  estado: EstadoEspera;
  notas: string;
}

export type TipoLembrete = "confirmacao" | "lembrete24h" | "lembrete1h" | "followup";
export type EstadoLembrete = "pendente" | "enviado" | "falhou";
export type CanalLembrete = "whatsapp" | "sms" | "email";

export interface Lembrete {
  id: string;
  consultaId: string;
  pacienteNome: string;
  medicoNome: string;
  dataConsulta: string;
  horaConsulta: string;
  tipo: TipoLembrete;
  estado: EstadoLembrete;
  dataEnvio: string;
  canal: CanalLembrete;
}
