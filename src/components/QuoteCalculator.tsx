"use client";

import React, { useState } from "react";
import {
  Calculator,
  Plus,
  Trash2,
  Send,
  Copy,
  Check,
  Info,
} from "lucide-react";
import { CATALOGO_PRENDAS } from "@/data/seedData";
import {
  CotizacionItem,
  CurvaTallas,
  Empresa,
  LineaProducto,
  Oportunidad,
} from "@/types/crm";

interface Props {
  empresas: Empresa[];
  tasaCambio: number;
  dualCurrency: boolean;
  onCreateOportunidad: (opp: Oportunidad) => void;
}

const EMPTY_TALLAS: CurvaTallas = {
  xs: 0,
  s: 5,
  m: 10,
  l: 10,
  xl: 5,
  xxl: 0,
  xxxl: 0,
};

export default function QuoteCalculator({
  empresas,
  tasaCambio,
  dualCurrency,
  onCreateOportunidad,
}: Props) {
  const [empresaId, setEmpresaId] = useState(empresas[0]?.id || "");
  const [requiereMuestra, setRequiereMuestra] = useState(true);
  const [validezDias, setValidezDias] = useState(15);
  const [aplicarIVA, setAplicarIVA] = useState(true);
  const [copied, setCopied] = useState(false);

  const [items, setItems] = useState<CotizacionItem[]>([
    {
      id: "draft-1",
      producto_nombre: CATALOGO_PRENDAS[0].nombre,
      linea: CATALOGO_PRENDAS[0].linea,
      tela: CATALOGO_PRENDAS[0].tela_default,
      color: "Naranja Seguridad",
      tecnica_personalizacion: "Bordado ignífugo",
      ubicacion_logo: "Pecho izq. + espalda",
      costo_personalizacion_unit: 3.5,
      precio_base_unit: CATALOGO_PRENDAS[0].precio_base,
      tallas: { ...EMPTY_TALLAS },
    },
  ]);

  const addItem = () => {
    const p = CATALOGO_PRENDAS[2];
    setItems((prev) => [
      ...prev,
      {
        id: "draft-" + Date.now(),
        producto_nombre: p.nombre,
        linea: p.linea,
        tela: p.tela_default,
        color: "Negro Táctico",
        tecnica_personalizacion: "Bordado 1-2 colores",
        ubicacion_logo: "Pecho izquierdo",
        costo_personalizacion_unit: 2.0,
        precio_base_unit: p.precio_base,
        tallas: { xs: 0, s: 4, m: 8, l: 8, xl: 4, xxl: 0, xxxl: 0 },
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const updateItem = (id: string, patch: Partial<CotizacionItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  };

  const updateTalla = (id: string, key: keyof CurvaTallas, val: number) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, tallas: { ...it.tallas, [key]: Math.max(0, val) } }
          : it
      )
    );
  };

  const getItemCantidad = (it: CotizacionItem) => {
    const t = it.tallas;
    return t.xs + t.s + t.m + t.l + t.xl + t.xxl + t.xxxl;
  };

  const totalPiezasGlobal = items.reduce((s, it) => s + getItemCantidad(it), 0);

  const getDescuentoVolumen = (cant: number) => {
    if (cant >= 200) return 0.22;
    if (cant >= 50) return 0.15;
    if (cant >= 12) return 0.08;
    return 0;
  };

  const descPct = getDescuentoVolumen(totalPiezasGlobal);

  const calcItemSubtotal = (it: CotizacionItem) => {
    const t = it.tallas;
    const stdQty = t.xs + t.s + t.m + t.l + t.xl;
    const specialQty = t.xxl + t.xxxl;
    const baseConDesc = it.precio_base_unit * (1 - descPct);
    const specialUnit = baseConDesc * 1.15;
    const prendasTotal = stdQty * baseConDesc + specialQty * specialUnit;
    const persTotal = (stdQty + specialQty) * it.costo_personalizacion_unit;
    return prendasTotal + persTotal;
  };

  const subtotalUSD = items.reduce((s, it) => s + calcItemSubtotal(it), 0);
  const ivaUSD = aplicarIVA ? subtotalUSD * 0.16 : 0;
  const totalUSD = subtotalUSD + ivaUSD;
  const totalLocal = totalUSD * tasaCambio;

  const selectedEmpresa = empresas.find((e) => e.id === empresaId);

  const handleCopySummary = () => {
    const lines = [
      `*COTIZACIÓN TÉCNICA DE DOTACIÓN — UNIFORMPRO*`,
      `Cliente: ${selectedEmpresa?.razon_social || ""} (${selectedEmpresa?.tax_id || ""})`,
      `Validez: ${validezDias} días | Descuento volumen aplicado: ${(descPct * 100).toFixed(0)}%`,
      `----------------------------------`,
      ...items.map((it) => {
        const q = getItemCantidad(it);
        return `• ${it.producto_nombre} (${it.tela} - ${it.color}) | ${q} uds | Tallas: XS:${it.tallas.xs} S:${it.tallas.s} M:${it.tallas.m} L:${it.tallas.l} XL:${it.tallas.xl} 2XL:${it.tallas.xxl} 3XL:${it.tallas.xxxl} -> $${calcItemSubtotal(it).toFixed(2)}`;
      }),
      `----------------------------------`,
      `Total Piezas: ${totalPiezasGlobal} uds`,
      `Subtotal: $${subtotalUSD.toFixed(2)}`,
      aplicarIVA ? `Impuesto (16%): $${ivaUSD.toFixed(2)}` : `Exento de impuesto`,
      `*TOTAL USD: $${totalUSD.toFixed(2)}*`,
      ...(dualCurrency
        ? [
            `Ref. Moneda Local (Tasa ${tasaCambio}): ${totalLocal.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}`,
          ]
        : []),
    ];
    navigator.clipboard.writeText(lines.join("
"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendToKanban = () => {
    if (!empresaId || totalPiezasGlobal === 0) return;
    const mainLinea: LineaProducto = items[0]?.linea || "Industrial / Ignífuga";
    const newOpp: Oportunidad = {
      id: "opp-" + Date.now(),
      codigo: "OP-2026-" + String(Math.floor(100 + Math.random() * 900)),
      empresa_id: empresaId,
      linea_producto: mainLinea,
      etapa: "3. Cotización Enviada",
      fecha_ingreso: new Date().toISOString().slice(0, 10),
      fecha_cierre_est: new Date(Date.now() + 10 * 86400000)
        .toISOString()
        .slice(0, 10),
      monto_estimado: Number(totalUSD.toFixed(2)),
      probabilidad: 50,
      requiere_muestra: requiereMuestra,
      estado_muestra: requiereMuestra ? "Por enviar" : "No aplica",
      arte_tecnica: items[0]?.tecnica_personalizacion || "Bordado",
      arte_ubicacion: items[0]?.ubicacion_logo || "Pecho izquierdo",
      arte_aprobado: false,
      items: items,
      actividades: [
        {
          id: "act-" + Date.now(),
          fecha: new Date().toISOString().slice(0, 10),
          tipo: "WhatsApp",
          resumen: `Cotización formal generada por ${totalPiezasGlobal} piezas ($${totalUSD.toFixed(2)}).`,
          proxima_accion: "Confirmar recepción de cotización y coordinar arte/muestra",
          fecha_proxima: new Date(Date.now() + 3 * 86400000)
            .toISOString()
            .slice(0, 10),
        },
      ],
    };
    onCreateOportunidad(newOpp);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">
                Cotizador Técnico por Volumen y Curva de Tallas
              </h2>
            </div>
            <button
              onClick={addItem}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <Plus className="w-4 h-4" />
              Agregar Prenda
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Empresa / Cliente B2B
              </label>
              <select
                value={empresaId}
                onChange={(e) => setEmpresaId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
              >
                {empresas.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.razon_social} ({emp.tax_id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Validez de Oferta (días)
              </label>
              <input
                type="number"
                value={validezDias}
                onChange={(e) => setValidezDias(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex items-end gap-4 pb-2">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiereMuestra}
                  onChange={(e) => setRequiereMuestra(e.target.checked)}
                  className="accent-amber-500"
                />
                Requiere muestra física
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aplicarIVA}
                  onChange={(e) => setAplicarIVA(e.target.checked)}
                  className="accent-amber-500"
                />
                Incluir Impuesto (16%)
              </label>
            </div>
          </div>
        </div>

        {items.map((it, idx) => {
          const cantItem = getItemCantidad(it);
          const subItem = calcItemSubtotal(it);

          return (
            <div
              key={it.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Ítem #{idx + 1} · {it.linea}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-300">
                    {cantItem} piezas · Subtotal:{" "}
                    <strong className="text-emerald-400">
                      ${subItem.toFixed(2)}
                    </strong>
                  </span>
                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(it.id)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Modelo del Catálogo Técnico
                  </label>
                  <select
                    value={it.producto_nombre}
                    onChange={(e) => {
                      const found = CATALOGO_PRENDAS.find(
                        (p) => p.nombre === e.target.value
                      );
                      if (found) {
                        updateItem(it.id, {
                          producto_nombre: found.nombre,
                          linea: found.linea,
                          tela: found.tela_default,
                          precio_base_unit: found.precio_base,
                        });
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  >
                    {CATALOGO_PRENDAS.map((p) => (
                      <option key={p.id} value={p.nombre}>
                        {p.nombre} — Base ${p.precio_base.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Precio Base Unit. (USD)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={it.precio_base_unit}
                    onChange={(e) =>
                      updateItem(it.id, {
                        precio_base_unit: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Tela / Gramaje
                  </label>
                  <input
                    type="text"
                    value={it.tela}
                    onChange={(e) => updateItem(it.id, { tela: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Color Principal
                  </label>
                  <input
                    type="text"
                    value={it.color}
                    onChange={(e) => updateItem(it.id, { color: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Técnica Personalización
                  </label>
                  <select
                    value={it.tecnica_personalizacion}
                    onChange={(e) =>
                      updateItem(it.id, {
                        tecnica_personalizacion: e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  >
                    <option value="Bordado 1-2 colores">Bordado 1-2 colores</option>
                    <option value="Bordado 3+ colores">Bordado 3+ colores</option>
                    <option value="Bordado ignífugo">Bordado ignífugo</option>
                    <option value="Serigrafía / Estampado">Serigrafía / Estampado</option>
                    <option value="Cinta Reflectiva 3M">Cinta Reflectiva 3M</option>
                    <option value="Sin Personalización">Sin Personalización</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Ubicación de Logo / Reflectivos
                  </label>
                  <input
                    type="text"
                    value={it.ubicacion_logo}
                    onChange={(e) =>
                      updateItem(it.id, { ubicacion_logo: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Costo Bordado/Arte c/u ($)
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={it.costo_personalizacion_unit}
                    onChange={(e) =>
                      updateItem(it.id, {
                        costo_personalizacion_unit: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Curva de Tallas (Unidades por Talla)
                  </span>
                  <span className="text-[11px] text-amber-400/90">
                    * Tallas 2XL y 3XL incluyen +15% por consumo de tela
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {(["xs", "s", "m", "l", "xl", "xxl", "xxxl"] as (keyof CurvaTallas)[]).map(
                    (tKey) => (
                      <div key={tKey} className="text-center">
                        <label
                          className={`block text-[11px] font-bold uppercase mb-1 ${
                            tKey === "xxl" || tKey === "xxxl"
                              ? "text-amber-400"
                              : "text-slate-400"
                          }`}
                        >
                          {tKey === "xxl" ? "2XL" : tKey === "xxxl" ? "3XL" : tKey}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={it.tallas[tKey]}
                          onChange={(e) =>
                            updateTalla(it.id, tKey, Number(e.target.value))
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded py-1 text-center text-sm font-semibold text-white focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sticky top-36 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-2.5">
            Resumen Económico de Cotización
          </h3>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-300">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              <span>Escala de Descuento por Volumen</span>
            </div>
            <div className="grid grid-cols-3 gap-1 text-center pt-1">
              <div
                className={`p-1.5 rounded border ${
                  totalPiezasGlobal >= 12 && totalPiezasGlobal < 50
                    ? "bg-amber-500/20 border-amber-500 text-amber-300 font-bold"
                    : "border-slate-800 text-slate-500"
                }`}
              >
                12–49 uds: -8%
              </div>
              <div
                className={`p-1.5 rounded border ${
                  totalPiezasGlobal >= 50 && totalPiezasGlobal < 200
                    ? "bg-amber-500/20 border-amber-500 text-amber-300 font-bold"
                    : "border-slate-800 text-slate-500"
                }`}
              >
                50–199 uds: -15%
              </div>
              <div
                className={`p-1.5 rounded border ${
                  totalPiezasGlobal >= 200
                    ? "bg-amber-500/20 border-amber-500 text-amber-300 font-bold"
                    : "border-slate-800 text-slate-500"
                }`}
              >
                200+ uds: -22%
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-300">
              <span>Total de Piezas:</span>
              <span className="font-bold text-white">
                {totalPiezasGlobal} unidades
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Descuento Volumen Aplicado:</span>
              <span className="font-semibold text-amber-400">
                {(descPct * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Subtotal Neto (USD):</span>
              <span className="font-semibold text-white">
                ${subtotalUSD.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-400 text-xs">
              <span>Impuesto (16%):</span>
              <span>${ivaUSD.toFixed(2)}</span>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
              <span className="font-bold text-white">TOTAL USD:</span>
              <span className="text-2xl font-extrabold text-emerald-400">
                ${totalUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>

            {dualCurrency && (
              <div className="flex justify-between text-xs text-slate-400">
                <span>Equivalente Local (Tasa {tasaCambio}):</span>
                <span className="font-semibold text-slate-200">
                  {totalLocal.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleSendToKanban}
              className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2.5 px-4 rounded-lg transition shadow"
            >
              <Send className="w-4 h-4" />
              Registrar en Embudo Kanban
            </button>

            <button
              onClick={handleCopySummary}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold py-2 px-4 rounded-lg transition"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  ¡Resumen Copiado para WhatsApp!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-amber-400" />
                  Copiar Cotización para WhatsApp
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
