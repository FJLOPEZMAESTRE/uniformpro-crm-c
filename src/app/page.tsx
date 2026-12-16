"use client";

import React, { useEffect, useState } from "react";
import NavbarKPIs from "@/components/NavbarKPIs";
import KanbanBoard from "@/components/KanbanBoard";
import QuoteCalculator from "@/components/QuoteCalculator";
import ClientsRenewals from "@/components/ClientsRenewals";
import OpportunityModal from "@/components/OpportunityModal";
import { INITIAL_EMPRESAS, INITIAL_OPORTUNIDADES } from "@/data/seedData";
import {
  Empresa,
  ETAPAS_CONFIG,
  EtapaKanban,
  Oportunidad,
} from "@/types/crm";

const STORAGE_KEY_OPPS = "uniformpro_crm_opps_v1";
const STORAGE_KEY_EMPS = "uniformpro_crm_emps_v1";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"kanban" | "cotizador" | "clientes">("kanban");
  const [empresas, setEmpresas] = useState<Empresa[]>(INITIAL_EMPRESAS);
  const [oportunidades, setOportunidades] = useState<Oportunidad[]>(INITIAL_OPORTUNIDADES);
  const [tasaCambio, setTasaCambio] = useState<number>(1.0);
  const [dualCurrency, setDualCurrency] = useState<boolean>(false);
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedOpps = localStorage.getItem(STORAGE_KEY_OPPS);
      const savedEmps = localStorage.getItem(STORAGE_KEY_EMPS);
      if (savedOpps) setOportunidades(JSON.parse(savedOpps));
      if (savedEmps) setEmpresas(JSON.parse(savedEmps));
    } catch {
      // Fallback a datos iniciales
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_OPPS, JSON.stringify(oportunidades));
    } catch {
      // Ignorar si el almacenamiento está bloqueado
    }
  }, [oportunidades]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EMPS, JSON.stringify(empresas));
    } catch {
      // Ignorar si el almacenamiento está bloqueado
    }
  }, [empresas]);

  const handleMoveEtapa = (
    oppId: string,
    nuevaEtapa: EtapaKanban,
    motivoPerdida?: string
  ) => {
    const cfg = ETAPAS_CONFIG.find((e) => e.etapa === nuevaEtapa);
    setOportunidades((prev) =>
      prev.map((o) =>
        o.id === oppId
          ? {
              ...o,
              etapa: nuevaEtapa,
              probabilidad: cfg ? cfg.prob : o.probabilidad,
              motivo_perdida:
                nuevaEtapa === "7. Perdida" ? motivoPerdida : undefined,
            }
          : o
      )
    );
  };

  const handleCreateOportunidad = (opp: Oportunidad) => {
    setOportunidades((prev) => [opp, ...prev]);
    setActiveTab("kanban");
  };

  const handleUpdateOpp = (updated: Oportunidad) => {
    setOportunidades((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
  };

  const handleAddEmpresa = (emp: Empresa) => {
    setEmpresas((prev) => [emp, ...prev]);
  };

  const handleExportCSV = () => {
    const headers = [
      "Codigo",
      "Empresa",
      "ID_Fiscal",
      "Linea",
      "Etapa",
      "Piezas",
      "Monto_USD",
      "Probabilidad_%",
      "Arte_Aprobado",
    ];
    const rows = oportunidades.map((o) => {
      const emp = empresas.find((e) => e.id === o.empresa_id);
      const pzas = o.items.reduce((s, it) => {
        const t = it.tallas;
        return s + t.xs + t.s + t.m + t.l + t.xl + t.xxl + t.xxxl;
      }, 0);
      return [
        o.codigo,
        `"${emp?.razon_social || ""}"`,
        emp?.tax_id || "",
        `"${o.linea_producto}"`,
        `"${o.etapa}"`,
        pzas,
        o.monto_estimado.toFixed(2),
        o.probabilidad,
        o.arte_aprobado ? "SI" : "NO",
      ].join(",");
    });
    const csvContent = "﻿" + [headers.join(","), ...rows].join("
");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `UniformPro_Pipeline_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedOpp =
    oportunidades.find((o) => o.id === selectedOppId) || null;
  const selectedEmpresa = selectedOpp
    ? empresas.find((e) => e.id === selectedOpp.empresa_id)
    : undefined;

  return (
    <main className="min-h-screen flex flex-col">
      <NavbarKPIs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        oportunidades={oportunidades}
        tasaCambio={tasaCambio}
        setTasaCambio={setTasaCambio}
        dualCurrency={dualCurrency}
        setDualCurrency={setDualCurrency}
        onExportCSV={handleExportCSV}
      />

      <div className="flex-1">
        {activeTab === "kanban" && (
          <KanbanBoard
            oportunidades={oportunidades}
            empresas={empresas}
            tasaCambio={tasaCambio}
            dualCurrency={dualCurrency}
            onMoveEtapa={handleMoveEtapa}
            onSelectOpp={(o) => setSelectedOppId(o.id)}
            onGoToCotizador={() => setActiveTab("cotizador")}
          />
        )}

        {activeTab === "cotizador" && (
          <QuoteCalculator
            empresas={empresas}
            tasaCambio={tasaCambio}
            dualCurrency={dualCurrency}
            onCreateOportunidad={handleCreateOportunidad}
          />
        )}

        {activeTab === "clientes" && (
          <ClientsRenewals
            empresas={empresas}
            onAddEmpresa={handleAddEmpresa}
            onCreateRenewalOpp={handleCreateOportunidad}
          />
        )}
      </div>

      <OpportunityModal
        opp={selectedOpp}
        empresa={selectedEmpresa}
        onClose={() => setSelectedOppId(null)}
        onUpdateOpp={handleUpdateOpp}
      />
    </main>
  );
}
