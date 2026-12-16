"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  PhoneCall,
  Factory,
  PlusCircle,
  Shirt,
} from "lucide-react";
import { Empresa, Oportunidad } from "@/types/crm";

interface Props {
  opp: Oportunidad | null;
  empresa?: Empresa;
  onClose: () => void;
  onUpdateOpp: (updated: Oportunidad) => void;
}

export default function OpportunityModal({
  opp,
  empresa,
  onClose,
  onUpdateOpp,
}: Props) {
  const [newLog, setNewLog] = useState("");
  const [logTipo, setLogTipo] = useState<"Llamada" | "WhatsApp" | "Visita" | "Muestra">("WhatsApp");

  if (!opp) return null;

  const toggleArteAprobado = () => {
    onUpdateOpp({ ...opp, arte_aprobado: !opp.arte_aprobado });
  };

  const handlePassToProduction = () => {
    onUpdateOpp({
      ...opp,
      arte_aprobado: true,
      etapa: "6. Ganada - A Producción",
      probabilidad: 100,
    });
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLog.trim()) return;
    const act = {
      id: "act-" + Date.now(),
      fecha: new Date().toISOString().slice(0, 10),
      tipo: logTipo,
      resumen: newLog,
      proxima_accion: "Seguimiento comercial",
      fecha_proxima: new Date(Date.now() + 3 * 86400000)
        .toISOString()
        .slice(0, 10),
    };
    onUpdateOpp({
      ...opp,
      actividades: [act, ...opp.actividades],
    });
    setNewLog("");
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 space-y-5 my-8">
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                {opp.codigo}
              </span>
              <span className="text-xs text-slate-400">{opp.etapa}</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              {empresa?.razon_social}
            </h3>
            <p className="text-xs text-slate-400">
              ID Fiscal: {empresa?.tax_id} · Contacto: {empresa?.contacto_nombre} (
              {empresa?.contacto_cargo})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <p className="text-[11px] text-slate-400">Aprobación de Arte</p>
            <p className="text-xs font-semibold text-white mt-0.5">
              {opp.arte_tecnica} ({opp.arte_ubicacion})
            </p>
            <button
              onClick={toggleArteAprobado}
              className={`mt-2 w-full py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                opp.arte_aprobado
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-amber-600 hover:bg-amber-500 text-white"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {opp.arte_aprobado ? "Arte Aprobado por Cliente" : "Marcar Arte Aprobado"}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <p className="text-[11px] text-slate-400">Muestra Física</p>
            <p className="text-xs font-semibold text-white mt-0.5">
              Estado: {opp.estado_muestra}
            </p>
            {empresa && (
              <a
                href={`https://wa.me/${empresa.contacto_whatsapp}?text=${encodeURIComponent(
                  `Hola ${empresa.contacto_nombre}, te saludamos respecto a la cotización ${opp.codigo}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 w-full py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Contactar por WhatsApp
              </a>
            )}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div>
              <p className="text-[11px] text-slate-400">Monto Cotizado</p>
              <p className="text-lg font-extrabold text-emerald-400">
                ${opp.monto_estimado.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <button
              onClick={handlePassToProduction}
              className="mt-2 w-full py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5"
            >
              <Factory className="w-3.5 h-3.5" />
              Emitir Orden a Taller
            </button>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
          <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Shirt className="w-4 h-4 text-amber-400" />
            Desglose de Prendas y Curva de Tallas
          </h4>
          {opp.items.length === 0 ? (
            <p className="text-xs text-slate-500">
              Sin ítems detallados aún. Usa el Cotizador para agregar curva de tallas.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800">
                    <th className="py-1.5">Prenda / Tela</th>
                    <th className="py-1.5 text-center">XS</th>
                    <th className="py-1.5 text-center">S</th>
                    <th className="py-1.5 text-center">M</th>
                    <th className="py-1.5 text-center">L</th>
                    <th className="py-1.5 text-center">XL</th>
                    <th className="py-1.5 text-center">2XL</th>
                    <th className="py-1.5 text-center">3XL</th>
                    <th className="py-1.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {opp.items.map((it) => {
                    const t = it.tallas;
                    const tot = t.xs + t.s + t.m + t.l + t.xl + t.xxl + t.xxxl;
                    return (
                      <tr key={it.id}>
                        <td className="py-2">
                          <p className="font-semibold text-white">
                            {it.producto_nombre}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {it.tela} · {it.color}
                          </p>
                        </td>
                        <td className="text-center">{t.xs}</td>
                        <td className="text-center">{t.s}</td>
                        <td className="text-center">{t.m}</td>
                        <td className="text-center">{t.l}</td>
                        <td className="text-center">{t.xl}</td>
                        <td className="text-center text-amber-400">{t.xxl}</td>
                        <td className="text-center text-amber-400">{t.xxxl}</td>
                        <td className="text-right font-bold text-emerald-400">
                          {tot} uds
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-slate-300">
            Bitácora de Seguimiento Comercial
          </h4>
          <form onSubmit={handleAddActivity} className="flex gap-2">
            <select
              value={logTipo}
              onChange={(e) => setLogTipo(e.target.value as "Llamada" | "WhatsApp" | "Visita" | "Muestra")}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Llamada">Llamada</option>
              <option value="Visita">Visita</option>
              <option value="Muestra">Muestra</option>
            </select>
            <input
              type="text"
              placeholder="Registrar gestión, llamada o acuerdo con el cliente..."
              value={newLog}
              onChange={(e) => setNewLog(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Agregar
            </button>
          </form>

          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {opp.actividades.map((a) => (
              <div
                key={a.id}
                className="bg-slate-950 border border-slate-800/80 rounded-lg px-3 py-2 text-xs flex justify-between gap-3"
              >
                <div>
                  <span className="font-bold text-amber-400">[{a.tipo}] </span>
                  <span className="text-slate-200">{a.resumen}</span>
                </div>
                <span className="text-slate-500 shrink-0">{a.fecha}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
