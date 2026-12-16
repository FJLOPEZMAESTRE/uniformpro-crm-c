export type EtapaKanban =
  | "1. Solicitud / Lead"
  | "2. Levantamiento / Muestra"
  | "3. Cotización Enviada"
  | "4. Negociación"
  | "5. Aprobación Arte y Tallas"
  | "6. Ganada - A Producción"
  | "7. Perdida";

export type LineaProducto =
  | "Industrial / Ignífuga"
  | "Táctica / Seguridad"
  | "Médica / Antifluido"
  | "Rescate / Emergencias"
  | "Corporativa / Administrativa";

export type CicloDotacion = "Trimestral" | "Semestral" | "Anual";

export interface CurvaTallas {
  xs: number;
  s: number;
  m: number;
  l: number;
  xl: number;
  xxl: number;
  xxxl: number;
}

export interface Empresa {
  id: string;
  tax_id: string;
  razon_social: string;
  sector: string;
  direccion_fiscal: string;
  condicion_pago: string;
  ciclo_dotacion: CicloDotacion;
  empleados_aprox: number;
  contacto_nombre: string;
  contacto_cargo: string;
  contacto_whatsapp: string;
  contacto_email: string;
  ultima_entrega?: string;
}

export interface CotizacionItem {
  id: string;
  producto_nombre: string;
  linea: LineaProducto;
  tela: string;
  color: string;
  tecnica_personalizacion: string;
  ubicacion_logo: string;
  costo_personalizacion_unit: number;
  precio_base_unit: number;
  tallas: CurvaTallas;
}

export interface ActividadSeguimiento {
  id: string;
  fecha: string;
  tipo: "Llamada" | "WhatsApp" | "Visita" | "Muestra";
  resumen: string;
  proxima_accion: string;
  fecha_proxima: string;
}

export interface Oportunidad {
  id: string;
  codigo: string;
  empresa_id: string;
  linea_producto: LineaProducto;
  etapa: EtapaKanban;
  fecha_ingreso: string;
  fecha_cierre_est: string;
  monto_estimado: number;
  probabilidad: number;
  requiere_muestra: boolean;
  estado_muestra: "No aplica" | "Por enviar" | "Entregada" | "Aprobada";
  arte_tecnica: string;
  arte_ubicacion: string;
  arte_aprobado: boolean;
  motivo_perdida?: string;
  items: CotizacionItem[];
  actividades: ActividadSeguimiento[];
}

export const ETAPAS_CONFIG: { etapa: EtapaKanban; prob: number; color: string }[] = [
  { etapa: "1. Solicitud / Lead", prob: 10, color: "border-slate-500" },
  { etapa: "2. Levantamiento / Muestra", prob: 30, color: "border-sky-500" },
  { etapa: "3. Cotización Enviada", prob: 50, color: "border-amber-500" },
  { etapa: "4. Negociación", prob: 70, color: "border-orange-500" },
  { etapa: "5. Aprobación Arte y Tallas", prob: 90, color: "border-indigo-500" },
  { etapa: "6. Ganada - A Producción", prob: 100, color: "border-emerald-500" },
  { etapa: "7. Perdida", prob: 0, color: "border-rose-500" },
];
