"use client";

import React, { useState } from "react";
import {
  Building2,
  RefreshCw,
  UserPlus,
  PhoneCall,
  CalendarClock,
} from "lucide-react";
import { CicloDotacion, Empresa, Oportunidad } from "@/types/crm";

interface Props {
  empresas: Empresa[];
  onAddEmpresa: (emp: Empresa) => void;
  onCreateRenewalOpp: (opp: Oportunidad) => void;
}

export default function ClientsRenewals({
  empresas,
  onAddEmpresa,
  onCreateRenewalOpp,
}: Props) {
  const [taxId, setTaxId] = useState("");
  const [razonSocial, setRazonSocial] = useState("");
  const [sector, setSector] = useState("Petrolero / Industrial");
  const [ciclo, setCiclo] = useState<CicloDotacion>("Semestral");
  const [condicion, setCondicion] = useState("50% Anticipo / 50% Entrega");
  const [contactoNombre, setContactoNombre] = useState("");
  const [contactoCargo, setContactoCargo] = useState("Coord. SHA / Procura");
  const [contactoWhatsapp, setContactoWhatsapp] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxId || !razonSocial) return;
    const newEmp: Empresa = {
      id: "CLI-" + String(empresas.length + 1).padStart(3, "0"),
      tax_id: taxId.toUpperCase(),
      razon_social: razonSocial,
      sector,
      direccion_fiscal: "Zona Industrial Corporativa",
      condicion_pago: condicion,
      ciclo_dotacion: ciclo,
      empleados_aprox: 50,
      contacto_nombre: contactoNombre || "Encargado de Procura",
      contacto_cargo: contactoCargo,
      contacto_whatsapp: contactoWhatsapp.replace(/\D/g, "") || "584140001099",
      contacto_email: "compras@empresa.com",
    };
    onAddEmpresa(newEmp);
    setTaxId("");
    setRazonSocial("");
    setContactoNombre("");
    setContactoWhatsapp("");
  };

  const getDiasParaRenovacion = (emp: Empresa) => {
    if (!emp.ultima_entrega) return null;
    const base = new Date(emp.ultima_entrega);
    const meses =
      emp.ciclo_dotacion === "Trimestral"
        ? 3
        : emp.ciclo_dotacion === "Semestral"
        ? 6
        : 12;
    const fechaRenov = new Date(base);
    fechaRenov.setMonth(fechaRenov.getMonth() + meses);
    const hoy = new Date();
    const diffDias = Math.ceil(
      (fechaRenov.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      fechaRenov: fechaRenov.toISOString().slice(0, 10),
      diffDias,
    };
  };

  const alertasRenovacion = empresas
    .map((emp) => ({ emp, info: getDiasParaRenovacion(emp) }))
    .filter((x) => x.info !== null && x.info.diffDias <= 45);

  const triggerRenewal = (emp: Empresa) => {
    const opp: Oportunidad = {
      id: "opp-ren-" + Date.now(),
      codigo: "REN-2026-" + String(Math.floor(100 + Math.random() * 900)),
      empresa_id: emp.id,
      linea_producto: "Industrial / Ignífuga",
      etapa: "1. Solicitud / Lead",
      fecha_ingreso: new Date().toISOString().slice(0, 10),
      fecha_cierre_est: new Date(Date.now() + 20 * 86400000)
        .toISOString()
        .slice(0, 10),
      monto_estimado: 3500,
      probabilidad: 10,
      requiere_muestra: false,
      estado_muestra: "No aplica",
      arte_tecnica: "Bordado corporativo",
      arte_ubicacion: "Pecho izquierdo",
      arte_aprobado: true,
      items: [],
      actividades: [
        {
          id: "act-" + Date.now(),
          fecha: new Date().toISOString().slice(0, 10),
          tipo: "Llamada",
          resumen: `Renovación programada de dotación (${emp.ciclo_dotacion}).`,
          proxima_accion: "Contactar para levantamiento de tallas de nueva dotación",
          fecha_proxima: new Date(Date.now() + 2 * 86400000)
            .toISOString()
            .slice(0, 10),
        },
      ],
    };
    onCreateRenewalOpp(opp);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-5 space-y-5">
      <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <CalendarClock className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold text-white">
            Alertas de Renovación de Dotación (Ventana ≤ 45 días)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {alertasRenovacion.map(({ emp, info }) => (
            <div
              key={emp.id}
              className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-400">
                    Ciclo {emp.ciclo_dotacion}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      (info?.diffDias ?? 0) <= 15
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {(info?.diffDias ?? 0) < 0
                      ? `Vencida hace ${Math.abs(info?.diffDias ?? 0)}d`
                      : `En ${info?.diffDias} días (${info?.fechaRenov})`}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mt-1">
                  {emp.razon_social}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Contacto: {emp.contacto_nombre} ({emp.contacto_cargo})
                </p>
              </div>

              <button
                onClick={() => triggerRenewal(emp)}
                className="w-full flex items-center justify-center gap-1.5 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40 text-xs font-semibold py-2 rounded-lg transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Abrir Oportunidad de Renovación
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <UserPlus className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Registrar Nueva Empresa B2B
            </h3>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              ID Fiscal / RIF
            </label>
            <input
              type="text"
              required
              placeholder="J-30123456-7"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Razón Social
            </label>
            <input
              type="text"
              required
              placeholder="Nombre de la empresa"
              value={razonSocial}
              onChange={(e) => setRazonSocial(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Sector
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white"
              >
                <option>Petrolero / Industrial</option>
                <option>Salud / Médico</option>
                <option>Seguridad Privada</option>
                <option>Rescate / Emergencias</option>
                <option>Corporativo / Admin.</option>
                <option>Gobierno / Público</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Ciclo Dotación
              </label>
              <select
                value={ciclo}
                onChange={(e) => setCiclo(e.target.value as CicloDotacion)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white"
              >
                <option value="Trimestral">Trimestral</option>
                <option value="Semestral">Semestral</option>
                <option value="Anual">Anual</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Condición Comercial
            </label>
            <select
              value={condicion}
              onChange={(e) => setCondicion(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
            >
              <option>50% Anticipo / 50% Entrega</option>
              <option>Contado</option>
              <option>Crédito 15 días</option>
              <option>Crédito 30 días</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Contacto Decisor
              </label>
              <input
                type="text"
                placeholder="Ing. / Lic."
                value={contactoNombre}
                onChange={(e) => setContactoNombre(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                WhatsApp
              </label>
              <input
                type="text"
                placeholder="584140001099"
                value={contactoWhatsapp}
                onChange={(e) => setContactoWhatsapp(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-2.5 rounded-lg transition"
          >
            Guardar Cuenta en Directorio
          </button>
        </form>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5 mb-3">
            <Building2 className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Directorio Maestro de Cuentas ({empresas.length})
            </h3>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 px-2">Empresa / ID Fiscal</th>
                <th className="py-2 px-2">Sector</th>
                <th className="py-2 px-2">Contacto / Cargo</th>
                <th className="py-2 px-2">Ciclo / Pago</th>
                <th className="py-2 px-2 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {empresas.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-950/60">
                  <td className="py-2.5 px-2">
                    <p className="font-bold text-white">{emp.razon_social}</p>
                    <p className="text-[11px] text-slate-400">{emp.tax_id}</p>
                  </td>
                  <td className="py-2.5 px-2 text-slate-300">{emp.sector}</td>
                  <td className="py-2.5 px-2">
                    <p className="text-slate-200">{emp.contacto_nombre}</p>
                    <p className="text-[11px] text-slate-400">
                      {emp.contacto_cargo}
                    </p>
                  </td>
                  <td className="py-2.5 px-2">
                    <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold">
                      {emp.ciclo_dotacion}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {emp.condicion_pago}
                    </p>
                  </td>
                  <td className="py-2.5 px-2 text-right">
                    <a
                      href={`https://wa.me/${emp.contacto_whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 transition"
                    >
                      <PhoneCall className="w-3 h-3" />
                      WhatsApp
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
