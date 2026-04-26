"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Stethoscope,
  Settings,
  Ghost,
  X,
  Clock,
} from "lucide-react";

const navegacao = [
  { href: "/", label: "Painel", icone: LayoutDashboard },
  { href: "/consultas", label: "Consultas", icone: CalendarDays },
  { href: "/pacientes", label: "Pacientes", icone: Users },
  { href: "/medicos", label: "Médicos", icone: Stethoscope },
  { href: "/lista-espera", label: "Lista de Espera", icone: Clock },
  { href: "/configuracoes", label: "Definições", icone: Settings },
];

interface SidebarProps {
  aberta: boolean;
  fechar: () => void;
}

export default function Sidebar({ aberta, fechar }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay mobile */}
      {aberta && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={fechar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-30 h-full w-64 flex flex-col
          transition-transform duration-300
          lg:static lg:translate-x-0
          ${aberta ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{ backgroundColor: "#1B2B5E" }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#2DD4BF" }}
            >
              <Ghost className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">Agenda</p>
              <p className="font-bold text-sm leading-tight" style={{ color: "#2DD4BF" }}>
                Fantasma
              </p>
            </div>
          </div>
          <button
            onClick={fechar}
            className="lg:hidden text-white/60 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navegação */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navegacao.map(({ href, label, icone: Icone }) => {
            const ativo = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={fechar}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                  transition-all duration-200 group
                  ${
                    ativo
                      ? "text-white"
                      : "text-white/60 hover:text-white hover:bg-white/10"
                  }
                `}
                style={ativo ? { backgroundColor: "#2DD4BF" } : {}}
              >
                <Icone className="w-5 h-5 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Rodapé */}
        <div className="px-6 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ backgroundColor: "#2DD4BF" }}
            >
              AC
            </div>
            <div>
              <p className="text-white text-xs font-medium">Clínica Central</p>
              <p className="text-white/50 text-xs">Administrador</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
