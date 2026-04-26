"use client";

import { Menu, Bell, Search } from "lucide-react";

interface HeaderProps {
  titulo: string;
  abrirSidebar: () => void;
}

export default function Header({ titulo, abrirSidebar }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={abrirSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            style={{ color: "#1B2B5E" }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold" style={{ color: "#1B2B5E" }}>
            {titulo}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Barra de pesquisa */}
          <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 w-48 lg:w-64">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Pesquisar..."
              className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
            />
          </div>

          {/* Notificações */}
          <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <Bell className="w-5 h-5 text-gray-500" />
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
              style={{ backgroundColor: "#2DD4BF" }}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
