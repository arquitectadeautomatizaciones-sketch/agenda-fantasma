import { EstadoConsulta } from "@/lib/types";

const config: Record<
  EstadoConsulta,
  { label: string; classes: string }
> = {
  confirmada: {
    label: "Confirmada",
    classes: "bg-green-100 text-green-700",
  },
  pendente: {
    label: "Pendente",
    classes: "bg-yellow-100 text-yellow-700",
  },
  cancelada: {
    label: "Cancelada",
    classes: "bg-red-100 text-red-700",
  },
  concluida: {
    label: "Concluída",
    classes: "bg-gray-100 text-gray-600",
  },
};

export default function EstadoBadge({ estado }: { estado: EstadoConsulta }) {
  const { label, classes } = config[estado];
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
      {label}
    </span>
  );
}
