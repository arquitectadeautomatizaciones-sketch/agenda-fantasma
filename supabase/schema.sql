-- ============================================================
-- Agenda Fantasma — Schema + Seed
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- TABELAS
-- ============================================================

create table if not exists medicos (
  id            text primary key,
  nome          text not null,
  especialidade text not null,
  email         text not null,
  telefone      text not null,
  avatar        text not null,
  ativo         boolean not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists pacientes (
  id              text primary key,
  nome            text not null,
  data_nascimento date not null,
  email           text not null,
  telefone        text not null,
  nif             text not null,
  numero_utente   text not null,
  morada          text not null,
  historico       integer not null default 0,
  created_at      timestamptz not null default now()
);

create table if not exists consultas (
  id            text primary key,
  paciente_id   text not null references pacientes(id) on delete cascade,
  paciente_nome text not null,
  medico_id     text not null references medicos(id) on delete cascade,
  medico_nome   text not null,
  especialidade text not null,
  data          date not null,
  hora          text not null,
  duracao       integer not null default 30,
  estado        text not null check (estado in ('confirmada','pendente','cancelada','concluida')),
  notas         text not null default '',
  tipo          text not null check (tipo in ('presencial','teleconsulta')),
  created_at    timestamptz not null default now()
);

create table if not exists lista_espera (
  id                  text primary key,
  paciente_nome       text not null,
  telefone            text not null,
  email               text not null,
  especialidade       text not null,
  medico_preferido_id text references medicos(id) on delete set null,
  data_inscricao      date not null,
  prioridade          text not null check (prioridade in ('urgente','normal')),
  estado              text not null check (estado in ('aguardando','contactado','agendado')),
  notas               text not null default '',
  created_at          timestamptz not null default now()
);

-- RLS (Row Level Security) — público por ahora, ajustar según auth
-- ============================================================
alter table medicos   enable row level security;
alter table pacientes enable row level security;
alter table consultas enable row level security;
alter table lista_espera enable row level security;

create policy "Acesso público a medicos"    on medicos    for all using (true) with check (true);
create policy "Acesso público a pacientes"  on pacientes  for all using (true) with check (true);
create policy "Acesso público a consultas"  on consultas  for all using (true) with check (true);
create policy "Acesso público a lista_espera" on lista_espera for all using (true) with check (true);

-- ============================================================
-- SEED — Dados de demonstração
-- ============================================================

insert into medicos (id, nome, especialidade, email, telefone, avatar, ativo) values
  ('m1', 'Dra. Ana Ferreira',   'Medicina Geral e Familiar', 'ana.ferreira@agendafantasma.pt',   '+351 912 345 678', 'AF', true),
  ('m2', 'Dr. João Santos',     'Cardiologia',               'joao.santos@agendafantasma.pt',    '+351 913 456 789', 'JS', true),
  ('m3', 'Dra. Mariana Costa',  'Pediatria',                 'mariana.costa@agendafantasma.pt',  '+351 914 567 890', 'MC', true),
  ('m4', 'Dr. Rui Oliveira',    'Ortopedia',                 'rui.oliveira@agendafantasma.pt',   '+351 915 678 901', 'RO', false),
  ('m5', 'Dra. Sofia Mendes',   'Dermatologia',              'sofia.mendes@agendafantasma.pt',   '+351 916 789 012', 'SM', true)
on conflict (id) do nothing;

insert into pacientes (id, nome, data_nascimento, email, telefone, nif, numero_utente, morada, historico) values
  ('p1', 'Carlos Rodrigues',  '1978-04-12', 'carlos.rodrigues@email.pt', '+351 961 234 567', '123 456 789', '145 678 901', 'Rua das Flores, 12, 1100-200 Lisboa',              8),
  ('p2', 'Maria João Silva',  '1990-11-23', 'mj.silva@email.pt',         '+351 962 345 678', '234 567 890', '256 789 012', 'Av. da República, 45, 4000-412 Porto',             3),
  ('p3', 'António Pereira',   '1965-07-30', 'antonio.pereira@email.pt',  '+351 963 456 789', '345 678 901', '367 890 123', 'Praça do Comércio, 8, 8000-000 Faro',             15),
  ('p4', 'Beatriz Lopes',     '2002-02-14', 'beatriz.lopes@email.pt',    '+351 964 567 890', '456 789 012', '478 901 234', 'Rua de Santa Catarina, 77, 4000-445 Porto',        1),
  ('p5', 'Francisco Martins', '1955-09-08', 'francisco.martins@email.pt','+351 965 678 901', '567 890 123', '589 012 345', 'Rua do Ouro, 150, 1100-061 Lisboa',               22),
  ('p6', 'Inês Carvalho',     '1988-06-19', 'ines.carvalho@email.pt',    '+351 966 789 012', '678 901 234', '690 123 456', 'Rua do Alecrim, 34, 1200-017 Lisboa',              5)
on conflict (id) do nothing;

insert into consultas (id, paciente_id, paciente_nome, medico_id, medico_nome, especialidade, data, hora, duracao, estado, notas, tipo) values
  ('c1',  'p1', 'Carlos Rodrigues',  'm1', 'Dra. Ana Ferreira',  'Medicina Geral e Familiar', '2026-04-25', '09:00', 30, 'confirmada', 'Consulta de rotina anual',          'presencial'),
  ('c2',  'p2', 'Maria João Silva',  'm2', 'Dr. João Santos',    'Cardiologia',               '2026-04-25', '10:30', 45, 'pendente',   'Primeira consulta de cardiologia',  'presencial'),
  ('c3',  'p3', 'António Pereira',   'm1', 'Dra. Ana Ferreira',  'Medicina Geral e Familiar', '2026-04-25', '11:00', 30, 'confirmada', 'Renovação de receita médica',       'teleconsulta'),
  ('c4',  'p4', 'Beatriz Lopes',     'm3', 'Dra. Mariana Costa', 'Pediatria',                 '2026-04-25', '14:00', 30, 'confirmada', 'Consulta de desenvolvimento',       'presencial'),
  ('c5',  'p5', 'Francisco Martins', 'm2', 'Dr. João Santos',    'Cardiologia',               '2026-04-26', '09:30', 60, 'confirmada', 'Avaliação pós-cirurgia',            'presencial'),
  ('c6',  'p6', 'Inês Carvalho',     'm5', 'Dra. Sofia Mendes',  'Dermatologia',              '2026-04-26', '10:00', 30, 'pendente',   'Análise de manchas cutâneas',       'presencial'),
  ('c7',  'p1', 'Carlos Rodrigues',  'm5', 'Dra. Sofia Mendes',  'Dermatologia',              '2026-04-24', '15:00', 30, 'concluida',  'Tratamento de acne',               'presencial'),
  ('c8',  'p3', 'António Pereira',   'm2', 'Dr. João Santos',    'Cardiologia',               '2026-04-23', '11:30', 45, 'cancelada',  'Consulta cancelada pelo paciente',  'presencial'),
  ('c9',  'p2', 'Maria João Silva',  'm3', 'Dra. Mariana Costa', 'Pediatria',                 '2026-04-27', '16:00', 30, 'confirmada', '',                                  'teleconsulta'),
  ('c10', 'p6', 'Inês Carvalho',     'm1', 'Dra. Ana Ferreira',  'Medicina Geral e Familiar', '2026-04-28', '09:00', 30, 'pendente',   'Dores de cabeça frequentes',        'presencial'),
  ('c11', 'p5', 'Francisco Martins', 'm3', 'Dra. Mariana Costa', 'Pediatria',                 '2026-04-25', '15:30', 30, 'cancelada',  'Cancelado por urgência familiar',   'presencial')
on conflict (id) do nothing;

insert into lista_espera (id, paciente_nome, telefone, email, especialidade, medico_preferido_id, data_inscricao, prioridade, estado, notas) values
  ('e1', 'Luísa Fonseca',  '+351 967 111 222', 'luisa.fonseca@email.pt',  'Pediatria',                'm3',  '2026-04-20', 'urgente', 'aguardando', 'Criança com febre recorrente, pede consulta urgente'),
  ('e2', 'Ricardo Nunes',  '+351 968 222 333', 'ricardo.nunes@email.pt',  'Cardiologia',              'm2',  '2026-04-18', 'normal',  'aguardando', 'Avaliação de pressão arterial elevada'),
  ('e3', 'Marta Sousa',    '+351 969 333 444', 'marta.sousa@email.pt',    'Medicina Geral e Familiar', null, '2026-04-22', 'normal',  'contactado', 'Renovação de receita'),
  ('e4', 'Jorge Pinto',    '+351 960 444 555', 'jorge.pinto@email.pt',    'Pediatria',                'm3',  '2026-04-19', 'urgente', 'aguardando', 'Alergia diagnosticada, precisa de acompanhamento'),
  ('e5', 'Ana Lima',       '+351 961 555 666', 'ana.lima@email.pt',       'Dermatologia',             'm5',  '2026-04-21', 'normal',  'aguardando', ''),
  ('e6', 'Paulo Correia',  '+351 962 666 777', 'paulo.correia@email.pt',  'Cardiologia',              null,  '2026-04-17', 'normal',  'agendado',   'Já agendado para 30 de abril')
on conflict (id) do nothing;
