"use client";

import React from "react";
import { Card, CardHeader, CardContent } from "@/ui/card";
import { PortfolioSummary } from "../PortfolioSummary";
import { CurrencyHistoryCharts } from "../CurrencyHistoryCharts";
import { PriceSimulator } from "../PriceSimulator";
import { useOverviewData } from "./useOverviewData";
import { PriceBar } from "./PriceBar";
import { SnapshotCarousel } from "./SnapshotCarousel";
import { SnapshotToolbar } from "./SnapshotToolbar";
import { OverviewDataTable } from "./OverviewDataTable";
import type { OverviewTableProps } from "./types";

export function OverviewTable({
  accounts: allAccounts,
  currencies: allCurrencies,
  isLoading,
}: OverviewTableProps) {
  const data = useOverviewData({ allAccounts, allCurrencies });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const carouselDates =
    data.isNewSnapshot && !data.snapshotDates.includes(data.todayDate)
      ? [data.todayDate, ...data.snapshotDates]
      : data.snapshotDates;

  return (
    <div className="flex flex-col items-center w-full">
      <div className="space-y-4 min-w-[70%]">
        {/* Precios en vivo */}
        <PriceBar
          prices={data.prices}
          loading={data.pricesLoading}
          onRefresh={data.fetchPrices}
        />

        {/* Carrusel de snapshots */}
        <SnapshotCarousel
          dates={carouselDates}
          selected={data.selectedDate}
          onSelect={(d) => {
            data.setIsNewSnapshot(false);
            data.setSelectedDate(d);
          }}
          loading={data.snapshotsLoading}
        />

        {/* Tabla Overview */}
        <Card className="w-full">
          <CardHeader>
            <SnapshotToolbar
              selectedDate={data.selectedDate}
              isEditing={data.isEditing}
              isNewSnapshot={data.isNewSnapshot}
              saving={data.saving}
              editingDate={data.editingDate}
              newDate={data.newDate}
              onSaveSnapshot={data.saveSnapshot}
              onUpdateSnapshot={data.updateSnapshot}
              onSaveClonedSnapshot={data.saveClonedSnapshot}
              onClone={data.cloneSnapshot}
              onEdit={() => data.setIsEditing(true)}
              onCancelEdit={data.cancelEdit}
              onEditDate={() => {
                data.setEditingDate(true);
                data.setNewDate(data.selectedDate?.split("T")[0] ?? "");
              }}
              onUpdateDate={data.updateSnapshotDate}
              onCancelDateEdit={() => {
                data.setEditingDate(false);
                data.setNewDate("");
              }}
              onNewDateChange={data.setNewDate}
            />
            {/* Switch precios actualizados / guardados */}
            {data.selectedDate && (
              <div className="flex items-center gap-3 mt-2">
                <span className="text-sm text-muted-foreground">
                  {data.useLivePrices ? "Precios actualizados" : "Precios guardados"}
                </span>
                <button
                  onClick={() => data.setUseLivePrices(!data.useLivePrices)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    data.useLivePrices ? "bg-primary" : "bg-muted"
                  }`}
                  title={
                    data.useLivePrices
                      ? "Usando precios en vivo de Binance"
                      : "Usando precios guardados en la BD"
                  }
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      data.useLivePrices ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <OverviewDataTable
              accounts={data.accounts}
              currencies={data.currencies}
              selectedDate={data.selectedDate}
              isEditing={data.isEditing}
              getCell={data.getCell}
              setCell={data.setCell}
              rowTotal={data.rowTotal}
              rowTotalUSD={data.rowTotalUSD}
              accountTotalUSD={data.accountTotalUSD}
              grandTotal={data.grandTotal}
            />
          </CardContent>
        </Card>

        {/* Portfolio: torta + leyenda */}
        <PortfolioSummary
          portfolioBreakdown={data.portfolioBreakdown}
          selectedDate={data.selectedDate}
        />

        {/* Histórico por moneda */}
        <CurrencyHistoryCharts
          snapshots={data.snapshots}
          currencies={allCurrencies}
        />

        {/* Simulador de precios */}
        <PriceSimulator
          snapshots={data.snapshots}
          currencies={allCurrencies}
          prices={data.prices}
        />
      </div>
    </div>
  );
}
