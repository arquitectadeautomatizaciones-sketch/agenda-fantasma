"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface Props {
  titulo: string;
  children: React.ReactNode;
}

export default function LayoutPrincipal({ titulo, children }: Props) {
  const [sidebarAberta, setSidebarAberta] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        aberta={sidebarAberta}
        fechar={() => setSidebarAberta(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header titulo={titulo} abrirSidebar={() => setSidebarAberta(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
