//  SISTEMA DE TEMAS
export const sectionThemes = {
  general: {
    bg: "bg-gradient-to-br from-blue-50/40 to-indigo-50/30",
    card: "border-l-blue-300 bg-white/80 backdrop-blur-sm",
    accent: "text-blue-700",
    light: "bg-blue-100/50",
  },
  ventas: {
    bg: "bg-gradient-to-br from-emerald-50/40 to-green-50/30",
    card: "border-l-green-300 bg-white/80 backdrop-blur-sm",
    accent: "text-green-700",
    light: "bg-green-100/50",
  },
  reportes: {
    bg: "bg-gradient-to-br from-rose-50/40 to-pink-50/30",
    card: "border-l-rose-300 bg-white/80 backdrop-blur-sm",
    accent: "text-rose-700",
    light: "bg-rose-100/50",
  },
};

//  DATOS ESTÁTICOS
export const CATEGORIAS_DATA = [
  { name: "Tecnología", value: 65, color: "#3b82f6" },
  { name: "Oficina", value: 25, color: "#10b981" },
  { name: "Hogar", value: 10, color: "#f59e0b" },
];

export const TRANSACCIONES_RECIENTES = [
  {
    id: 1,
    cliente: "María González",
    producto: "Laptop Dell",
    monto: 1200,
    fecha: "2024-01-15",
    estado: "completado",
  },
  {
    id: 2,
    cliente: "Carlos López",
    producto: "iPhone 15",
    monto: 999,
    fecha: "2024-01-15",
    estado: "completado",
  },
  {
    id: 3,
    cliente: "Ana Martínez",
    producto: "Silla Ergonómica",
    monto: 350,
    fecha: "2024-01-14",
    estado: "pendiente",
  },
  {
    id: 4,
    cliente: "Pedro Sánchez",
    producto: "Monitor 4K",
    monto: 450,
    fecha: "2024-01-14",
    estado: "completado",
  },
  {
    id: 5,
    cliente: "Laura Díaz",
    producto: "Teclado Mecánico",
    monto: 120,
    fecha: "2024-01-13",
    estado: "completado",
  },
];

export const METAS_DATA = [
  { mes: "Ene", meta: 50, actual: 45, cumplimiento: 90 },
  { mes: "Feb", meta: 55, actual: 52, cumplimiento: 95 },
  { mes: "Mar", meta: 60, actual: 38, cumplimiento: 63 },
  { mes: "Abr", meta: 65, actual: 67, cumplimiento: 103 },
  { mes: "May", meta: 70, actual: 71, cumplimiento: 101 },
  { mes: "Jun", meta: 75, actual: 84, cumplimiento: 112 },
];
