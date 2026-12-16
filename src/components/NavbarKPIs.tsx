"use client";

import React from "react";
import {
  ShieldCheck,
  TrendingUp,
  Layers,
  DollarSign,
  Briefcase,
  Download,
  Database,
} from "lucide-react";
import { Oportunidad } from "@/types/crm";
import { isSupabaseConfigured } from "@/lib/supabase";

interface Props {
  activeTab: "kanban" | "cotizador" | "clientes";
  setActiveTab: (t: "kanban" | "cotizador" | "clientes") => void;
  oportunidades: Oportunidad[];
  tasaCambio: number;
  setTasaCambio: (n: number) => void;
  dualCurrency: boolean;
  setDualCurrency: (b: boolean) => void;
  onExportCSV: () => void;
}

export default function NavbarKPIs({
  activeTab,
  setActiveTab,
  oportunidades,
  tasaCambio,
  setTasaCambio,
  dualCurrency,
  setDualCurrency,
  onExportCSV,
}: Props) {
  const activas = oportunidades.filter(
    (o) =>
      o.etapa !== "6. Ganada - A Producción" && o.etapa !== "7. Perdida"
  );

  const totalPiezas = oportunidades
    .filter((o) => o.etapa !== "7. Perdida")
    .reduce((acc, o) => {
      const pzas = o.items.reduce((s, it) => {
        const t = it.tallas;
        return s + t.xs + t.s + t.m + t.l + t.xl + t.xxl + t.xxxl;
      }, 0);
      return acc + pzas;
    }, 0);

  const montoTotal = oportunidades
    .filter((o) => o.etapa !== "7. Perdida")
    .reduce((acc, o) => acc + o.monto_estimado, 0);

  const pipelinePonderado = oportunidades.reduce(
    (acc, o) => acc + o.monto_estimado * (o.probabilidad / 100),
    0
  );

  const fmtUSD = (v: number) =>
    v.toLocaleString("en-US", { style: "currency", currency: "USD" });
  const fmtLocal = (v: number) =>
    "Local " +
    (v * tasaCambio).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-wider text-white uppercase">
                UniformPro
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                CRM B2B &amp; TALLER
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Dotación Industrial · Táctica · Médica · Corporativa
            </p>
          </div>
        </div>

        <nav className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab("kanban")}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition ${
              activeTab === "kanban"
                ? "bg-amber-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Embudo Kanban
          </button>
          <button
            onClick={() => setActiveTab("cotizador")}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition ${
              activeTab === "cotizador"
                ? "bg-amber-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Cotizador &amp; Tallas
          </button>
          <button
            onClick={() => setActiveTab("clientes")}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition ${
              activeTab === "clientes"
                ? "bg-amber-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Clientes &amp; Renovaciones
          </button>
        </nav>

        <div className="flex items-center gap-3 flex-wrap">
          <div
            title={
              isSupabaseConfigured
                ? "Conectado a Supabase PostgreSQL"
                : "Modo Local (localStorage)"
            }
            className="hidden xl:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md bg-slate-800/80 border border-slate-700 text-slate-300"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isSupabaseConfigured ? "Supabase Cloud" : "Almacenamiento Local"}</span>
          </div>

          {dualCurrency && (
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1">
              <span className="text-xs text-slate-400">Tasa Cambio:</span>
              <input
                type="number"
                step="0.01"
                value={tasaCambio}
                onChange={(e) => setTasaCambio(Math.max(0.01, Number(e.target.value)))}
                className="w-16 bg-transparent text-xs font-semibold text-amber-400 focus:outline-none text-right"
              />
            </div>
          )}

          <button
            onClick={() => setDualCurrency(!dualCurrency)}
            className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition ${
              dualCurrency
                ? "bg-amber-600/20 border-amber-500/50 text-amber-300"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:text-white"
            }`}
          >
            {dualCurrency ? "Multimoneda ON" : "Solo USD"}
          </button>

          <button
            onClick={onExportCSV}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium transition"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="bg-slate-950/70 border-t border-slate-800/80">
        <div className="max-w-[1600px] mx-auto px-4 py-2.5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Oportunidades Activas
              </p>
              <p className="text-lg font-bold text-white">{activas.length}</p>
            </div>
            <Briefcase className="w-5 h-5 text-sky-400" />
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Piezas en Embudo
              </p>
              <p className="text-lg font-bold text-white">
                {totalPiezas.toLocaleString()} uds
              </p>
            </div>
            <Layers className="w-5 h-5 text-amber-400" />
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Monto Total Cotizado
              </p>
              <p className="text-lg font-bold text-white">{fmtUSD(montoTotal)}</p>
              {dualCurrency && (
                <p className="text-[11px] text-slate-400">{fmtLocal(montoTotal)}</p>
              )}
            </div>
            <DollarSign className="w-5 h-5 text-emerald-400" />
          </div>

          <div className="bg-slate-900/90 border border-amber-500/30 rounded-lg px-3.5 py-2 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-amber-400/90">
                Pipeline Ponderado
              </p>
              <p className="text-lg font-bold text-amber-400">
                {fmtUSD(pipelinePonderado)}
              </p>
              {dualCurrency && (
                <p className="text-[11px] text-slate-400">
                  {fmtLocal(pipelinePonderado)}
                </p>
              )}
            </div>
            <TrendingUp className="w-5 h-5 text-amber-400" />
          </div>
        </div>
      </div>
    </header>
  );
}
