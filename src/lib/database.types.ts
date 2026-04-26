export type Database = {
  public: {
    Tables: {
      medicos: {
        Row: {
          id: string;
          nome: string;
          especialidade: string;
          email: string;
          telefone: string;
          avatar: string;
          ativo: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          nome: string;
          especialidade: string;
          email: string;
          telefone: string;
          avatar: string;
          ativo?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          especialidade?: string;
          email?: string;
          telefone?: string;
          avatar?: string;
          ativo?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      pacientes: {
        Row: {
          id: string;
          nome: string;
          data_nascimento: string;
          email: string;
          telefone: string;
          nif: string;
          numero_utente: string;
          morada: string;
          historico: number;
          created_at: string;
        };
        Insert: {
          id: string;
          nome: string;
          data_nascimento: string;
          email: string;
          telefone: string;
          nif: string;
          numero_utente: string;
          morada: string;
          historico?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          data_nascimento?: string;
          email?: string;
          telefone?: string;
          nif?: string;
          numero_utente?: string;
          morada?: string;
          historico?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      consultas: {
        Row: {
          id: string;
          paciente_id: string;
          paciente_nome: string;
          medico_id: string;
          medico_nome: string;
          especialidade: string;
          data: string;
          hora: string;
          duracao: number;
          estado: "confirmada" | "pendente" | "cancelada" | "concluida";
          notas: string;
          tipo: "presencial" | "teleconsulta";
          created_at: string;
        };
        Insert: {
          id: string;
          paciente_id: string;
          paciente_nome: string;
          medico_id: string;
          medico_nome: string;
          especialidade: string;
          data: string;
          hora: string;
          duracao?: number;
          estado: "confirmada" | "pendente" | "cancelada" | "concluida";
          notas?: string;
          tipo: "presencial" | "teleconsulta";
          created_at?: string;
        };
        Update: {
          id?: string;
          paciente_id?: string;
          paciente_nome?: string;
          medico_id?: string;
          medico_nome?: string;
          especialidade?: string;
          data?: string;
          hora?: string;
          duracao?: number;
          estado?: "confirmada" | "pendente" | "cancelada" | "concluida";
          notas?: string;
          tipo?: "presencial" | "teleconsulta";
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consultas_paciente_id_fkey";
            columns: ["paciente_id"];
            isOneToOne: false;
            referencedRelation: "pacientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultas_medico_id_fkey";
            columns: ["medico_id"];
            isOneToOne: false;
            referencedRelation: "medicos";
            referencedColumns: ["id"];
          }
        ];
      };
      lista_espera: {
        Row: {
          id: string;
          paciente_nome: string;
          telefone: string;
          email: string;
          especialidade: string;
          medico_preferido_id: string | null;
          data_inscricao: string;
          prioridade: "urgente" | "normal";
          estado: "aguardando" | "contactado" | "agendado";
          notas: string;
          created_at: string;
        };
        Insert: {
          id: string;
          paciente_nome: string;
          telefone: string;
          email: string;
          especialidade: string;
          medico_preferido_id?: string | null;
          data_inscricao: string;
          prioridade: "urgente" | "normal";
          estado: "aguardando" | "contactado" | "agendado";
          notas?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          paciente_nome?: string;
          telefone?: string;
          email?: string;
          especialidade?: string;
          medico_preferido_id?: string | null;
          data_inscricao?: string;
          prioridade?: "urgente" | "normal";
          estado?: "aguardando" | "contactado" | "agendado";
          notas?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lista_espera_medico_preferido_id_fkey";
            columns: ["medico_preferido_id"];
            isOneToOne: false;
            referencedRelation: "medicos";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
