"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Package,
  AlertTriangle,
  Plus,
} from "lucide-react";
import {
  Empresa,
  ETAPAS_CONFIG,
  EtapaKanban,
  Oportunidad,
} from "@/types/crm";

interface Props {
  oportunidades: Oportunidad[];
  empresas: Empresa[];
  tasaCambio: number;
  dualCurrency: boolean;
  onMoveEtapa: (oppId: string, nuevaEtapa: EtapaKanban, motivoPerdida?: string) => void;
  onSelectOpp: (opp: Oportunidad) => void;
  onGoToCotizador: () => void;
}

export default function KanbanBoard({
  oportunidades,
  empresas,
  tasaCambio,
  dualCurrency,
  onMoveEtapa,
  onSelectOpp,
  onGoToCotizador,
}: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [lineaFilter, setLineaFilter] = useState<string>("TODAS");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [lossModalOppId, setLossModalOppId] = useState<string | null>(null);
  const [motivoPerdida, setMotivoPerdida] = useState("Precio");

  const getEmpresa = (id: string) =>
    empresas.find((e) => e.id === id);

  const filteredOpps = oportunidades.filter((o) => {
    const emp = getEmpresa(o.empresa_id);
    const matchText =
      o.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp?.razon_social.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (emp?.tax_id.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchLinea =
      lineaFilter === "TODAS" || o.linea_producto === lineaFilter;
    return matchText && matchLinea;
  });

  const handleStageChangeRequest = (oppId: string, targetEtapa: EtapaKanban) => {
    if (targetEtapa === "7. Perdida") {
      setLossModalOppId(oppId);
    } else {
      onMoveEtapa(oppId, targetEtapa);
    }
  };

  const confirmLoss = () => {
    if (lossModalOppId) {
      onMoveEtapa(lossModalOppId, "7. Perdida", motivoPerdida);
      setLossModalOppId(null);
    }
  };

  const getTotalPiezas = (opp: Oportunidad) =>
    opp.items.reduce((acc, it) => {
      const t = it.tallas;
      return acc + t.xs + t.s + t.m + t.l + t.xl + t.xxl + t.xxxl;
    }, 0);

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3 rounded-xl">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por empresa, ID fiscal o código OP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={lineaFilter}
              onChange={(e) => setLineaFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="TODAS">Todas las Líneas</option>
              <option value="Industrial / Ignífuga">Industrial / Ignífuga</option>
              <option value="Táctica / Seguridad">Táctica / Seguridad</option>
              <option value="Médica / Antifluido">Médica / Antifluido</option>
              <option value="Rescate / Emergencias">Rescate / Emergencias</option>
              <option value="Corporativa / Administrativa">Corporativa / Administrativa</option>
            </select>
          </div>
        </div>

        <button
          onClick={onGoToCotizador}
          className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow"
        >
          <Plus className="w-4 h-4" />
          Nueva Cotización / Oportunidad
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 items-start">
        {ETAPAS_CONFIG.map(({ etapa, prob, color }) => {
          const cards = filteredOpps.filter((o) => o.etapa === etapa);
          const colMonto = cards.reduce((s, c) => s + c.monto_estimado, 0);

          return (
            <div
              key={etapa}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  handleStageChangeRequest(draggedId, etapa);
                  setDraggedId(null);
                }
              }}
              className={`bg-slate-900/90 border border-slate-800 border-t-4 ${color} rounded-xl p-2.5 min-h-[480px] flex flex-col gap-2.5`}
            >
              <div className="pb-2 border-b border-slate-800">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="text-xs font-bold text-slate-100 leading-tight">
                    {etapa}
                  </h3>
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {cards.length}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1 text-[11px] text-slate-400">
                  <span>Prob: {prob}%</span>
                  <span className="font-semibold text-slate-300">
                    ${colMonto.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 flex-1">
                {cards.map((opp) => {
                  const emp = getEmpresa(opp.empresa_id);
                  const piezas = getTotalPiezas(opp);

                  return (
                    <div
                      key={opp.id}
                      draggable
                      onDragStart={() => setDraggedId(opp.id)}
                      onClick={() => onSelectOpp(opp)}
                      className="bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg p-3 cursor-pointer transition shadow-sm group"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                        <span className="font-mono font-semibold text-amber-400">
                          {opp.codigo}
                        </span>
                        <span>{piezas} uds</span>
                      </div>

                      <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition line-clamp-2">
                        {emp?.razon_social || "Cliente Corporativo"}
                      </h4>

                      <p className="text-[11px] text-slate-400 mt-1">
                        {opp.linea_producto}
                      </p>

                      <div className="flex flex-wrap gap-1 mt-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border ${
                            opp.arte_aprobado
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                              : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                          }`}
                        >
                          {opp.arte_aprobado ? (
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          ) : (
                            <Clock className="w-2.5 h-2.5" />
                          )}
                          Arte: {opp.arte_aprobado ? "OK" : "Pend."}
                        </span>

                        {opp.requiere_muestra && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-300">
                            <Package className="w-2.5 h-2.5" />
                            {opp.estado_muestra}
                          </span>
                        )}
                      </div>

                      {opp.etapa === "7. Perdida" && opp.motivo_perdida && (
                        <div className="mt-2 text-[10px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded px-1.5 py-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          <span>Motivo: {opp.motivo_perdida}</span>
                        </div>
                      )}

                      <div
                        className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <p className="text-xs font-bold text-emerald-400">
                            ${opp.monto_estimado.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </p>
                          {dualCurrency && (
                            <p className="text-[10px] text-slate-500">
                              Local {(opp.monto_estimado * tasaCambio).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                            </p>
                          )}
                        </div>

                        <select
                          aria-label="Mover etapa"
                          value={opp.etapa}
                          onChange={(e) =>
                            handleStageChangeRequest(opp.id, e.target.value as EtapaKanban)
                          }
                          className="bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-300 px-1 py-0.5 max-w-[95px]"
                        >
                          {ETAPAS_CONFIG.map((ec) => (
                            <option key={ec.etapa} value={ec.etapa}>
                              {ec.etapa.split(".")[0]}. {ec.etapa.split(".")[1].trim().slice(0, 11)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {lossModalOppId && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-5 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
              Registrar Motivo de Pérdida
            </h3>
            <p className="text-xs text-slate-300">
              Para mover una oportunidad a <strong>7. Perdida</strong>, indica el
              motivo comercial o técnico:
            </p>
            <select
              value={motivoPerdida}
              onChange={(e) => setMotivoPerdida(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="Precio">Precio fuera de presupuesto</option>
              <option value="Tiempo de entrega">Tiempo de entrega requerido</option>
              <option value="Especificación técnica">Especificación técnica / Norma de tela</option>
              <option value="Competencia">Adjudicado a competencia</option>
              <option value="Proyecto cancelado">Proyecto cancelado / postergado por cliente</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setLossModalOppId(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={confirmLoss}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Confirmar Pérdida
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
