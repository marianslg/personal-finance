"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Account, Currency, Snapshot, Prices } from "./types";
import { USD_PRICES, isArsCurrency, parseDecimal, formatForInput } from "./utils";

interface UseOverviewDataProps {
  allAccounts: Account[];
  allCurrencies: Currency[];
}

export function useOverviewData({
  allAccounts,
  allCurrencies,
}: UseOverviewDataProps) {
  const [prices, setPrices] = useState<Prices>({ BTC: 0, ETH: 0, arsPerUsdt: 0 });
  const [pricesLoading, setPricesLoading] = useState(false);
  const [snapshotsLoading, setSnapshotsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isNewSnapshot, setIsNewSnapshot] = useState(false);
  const [editingDate, setEditingDate] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [useLivePrices, setUseLivePrices] = useState(false);

  // Datos filtrados por visibilidad y ordenados por posición
  const accounts = useMemo(
    () =>
      allAccounts
        .filter((a) => a.snapshotVisible)
        .sort((a, b) => (a.snapshotPosition ?? 999) - (b.snapshotPosition ?? 999)),
    [allAccounts],
  );

  const currencies = useMemo(
    () =>
      allCurrencies
        .filter((c) => c.snapshotVisible)
        .sort((a, b) => (a.snapshotPosition ?? 999) - (b.snapshotPosition ?? 999)),
    [allCurrencies],
  );

  // ─── Fetching ──────────────────────────────────────────────

  const fetchPrices = useCallback(async () => {
    setPricesLoading(true);
    try {
      const [btc, eth, usdtArs] = await Promise.all([
        fetch("https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT").then((r) => r.json()),
        fetch("https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT").then((r) => r.json()),
        fetch("https://api.binance.com/api/v3/ticker/price?symbol=USDTARS").then((r) => r.json()),
      ]);
      setPrices({
        BTC: parseFloat(btc.price),
        ETH: parseFloat(eth.price),
        arsPerUsdt: parseFloat(usdtArs.price) || 0,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setPricesLoading(false);
    }
  }, []);

  const fetchSnapshots = useCallback(async () => {
    setSnapshotsLoading(true);
    try {
      const res = await fetch("/api/snapshot");
      const data = await res.json();
      setSnapshots(data);
    } catch (e) {
      console.error(e);
    } finally {
      setSnapshotsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    fetchSnapshots();
  }, [fetchPrices, fetchSnapshots]);

  // ─── Snapshot CRUD ─────────────────────────────────────────

  const saveSnapshot = async () => {
    setSaving(true);
    try {
      const snapshotDate = new Date().toISOString();
      const snapshotsData = [];
      for (const c of currencies) {
        for (const a of accounts) {
          const qty = parseFloat(getCell(c.id, a.id)) || 0;
          if (qty > 0) {
            snapshotsData.push({
              accountId: a.id,
              currencyId: c.id,
              quantity: qty,
              pricePerUnitUSD: getPrice(c.code),
            });
          }
        }
      }
      if (snapshotsData.length === 0) {
        alert("No hay datos para guardar");
        return;
      }
      await fetch("/api/snapshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshots: snapshotsData, snapshotDate }),
      });
      await fetchSnapshots();
      alert("Snapshot guardado!");
    } catch (e) {
      console.error(e);
      alert("Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  const updateSnapshot = async () => {
    if (!selectedDate) return;
    setSaving(true);
    try {
      const snapshotsData = [];
      for (const c of allCurrencies) {
        for (const a of allAccounts) {
          const qty = parseDecimal(getCell(c.id, a.id));
          if (qty > 0) {
            snapshotsData.push({
              accountId: a.id,
              currencyId: c.id,
              quantity: qty,
              pricePerUnitUSD: getPrice(c.code),
            });
          }
        }
      }
      if (snapshotsData.length === 0) {
        alert("No hay datos para guardar");
        return;
      }
      await fetch("/api/snapshot", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshots: snapshotsData, snapshotDate: selectedDate }),
      });
      await fetchSnapshots();
      setIsEditing(false);
      alert("Snapshot actualizado!");
    } catch (e) {
      console.error(e);
      alert("Error al actualizar");
    } finally {
      setSaving(false);
    }
  };

  const updateSnapshotDate = async () => {
    if (!selectedDate || !newDate) return;
    setSaving(true);
    try {
      await fetch("/api/snapshot", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldDate: selectedDate, newDate }),
      });
      await fetchSnapshots();
      setSelectedDate(newDate);
      setEditingDate(false);
      setNewDate("");
      alert("Fecha actualizada!");
    } catch (e) {
      console.error(e);
      alert("Error al actualizar fecha");
    } finally {
      setSaving(false);
    }
  };

  const todayDate = new Date().toISOString().split("T")[0];

  const cloneSnapshot = () => {
    setIsNewSnapshot(true);
    setSelectedDate(todayDate);
    setIsEditing(true);
  };

  const saveClonedSnapshot = async () => {
    setSaving(true);
    try {
      const snapshotDate = new Date().toISOString();
      const snapshotsData = [];
      for (const c of currencies) {
        for (const a of accounts) {
          const qty = parseDecimal(getCell(c.id, a.id));
          if (qty > 0) {
            snapshotsData.push({
              accountId: a.id,
              currencyId: c.id,
              quantity: qty,
              pricePerUnitUSD: getPrice(c.code),
            });
          }
        }
      }
      if (snapshotsData.length === 0) {
        alert("No hay datos para guardar");
        return;
      }
      await fetch("/api/snapshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshots: snapshotsData, snapshotDate }),
      });
      await fetchSnapshots();
      setIsNewSnapshot(false);
      setIsEditing(false);
      alert("Snapshot guardado!");
    } catch (e) {
      console.error(e);
      alert("Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    if (isNewSnapshot) {
      setIsNewSnapshot(false);
      setSelectedDate(snapshotDates.length > 0 ? snapshotDates[0] : null);
      return;
    }
    if (selectedDate) {
      const dateSnapshots = snapshots.filter(
        (s) => s.snapshotDate.split("T")[0] === selectedDate.split("T")[0],
      );
      const restoredValues: Record<string, string> = {};
      dateSnapshots.forEach((s) => {
        restoredValues[`${s.currencyId}-${s.accountId}`] = formatForInput(s.quantity);
      });
      setValues(restoredValues);
    }
    setIsEditing(false);
  };

  // ─── Cargar snapshot seleccionado ──────────────────────────

  useEffect(() => {
    if (isNewSnapshot) return;
    if (selectedDate) {
      const dateSnapshots = snapshots.filter(
        (s) => s.snapshotDate.split("T")[0] === selectedDate.split("T")[0],
      );
      const newValues: Record<string, string> = {};
      dateSnapshots.forEach((s) => {
        newValues[`${s.currencyId}-${s.accountId}`] = formatForInput(s.quantity);
      });
      setValues(newValues);
      setIsEditing(false);
    } else {
      setValues({});
    }
  }, [selectedDate, snapshots, isNewSnapshot]);

  // Fechas únicas de snapshots
  const snapshotDates = useMemo(
    () => [...new Set(snapshots.map((s) => s.snapshotDate.split("T")[0]))].sort().reverse(),
    [snapshots],
  );

  useEffect(() => {
    if (isNewSnapshot) return;
    if (!snapshotDates.length) {
      if (selectedDate) setSelectedDate(null);
      return;
    }
    if (!selectedDate || !snapshotDates.includes(selectedDate)) {
      setSelectedDate(snapshotDates[0]);
    }
  }, [snapshotDates, selectedDate, isNewSnapshot]);

  // Auto-set useLivePrices: true for latest snapshot, false otherwise
  useEffect(() => {
    setUseLivePrices(
      selectedDate != null && snapshotDates.length > 0 && selectedDate === snapshotDates[0],
    );
  }, [selectedDate, snapshotDates]);

  // ─── Helpers de precios y celdas ───────────────────────────

  const getPrice = (code: string): number =>
    code === "BTC"
      ? prices.BTC
      : code === "ETH"
        ? prices.ETH
        : isArsCurrency(code)
          ? prices.arsPerUsdt > 0
            ? 1 / prices.arsPerUsdt
            : 0
          : USD_PRICES[code] ?? 1;

  const getCell = (cid: number, aid: number): string =>
    values[`${cid}-${aid}`] || "";

  const setCell = (cid: number, aid: number, v: string) =>
    setValues((p) => ({ ...p, [`${cid}-${aid}`]: v }));

  const rowTotal = (cid: number): number =>
    accounts.reduce((s, a) => s + parseDecimal(getCell(cid, a.id)), 0);

  // Para snapshots históricos, usar pricePerUnitUSD guardado
  const snapshotPriceMap: Record<number, number> = {};
  if (selectedDate && !isNewSnapshot) {
    snapshots
      .filter((s) => s.snapshotDate.split("T")[0] === selectedDate.split("T")[0])
      .forEach((s) => {
        snapshotPriceMap[s.currencyId] = parseFloat(s.pricePerUnitUSD);
      });
  }

  const getPriceForTotal = (code: string, cid: number): number => {
    // If useLivePrices is on, always use live price from Binance
    if (useLivePrices) return getPrice(code);
    // Otherwise, prefer stored price from the snapshot DB
    const stored = selectedDate && !isNewSnapshot ? snapshotPriceMap[cid] : 0;
    return stored || getPrice(code);
  };

  const rowTotalUSD = (code: string, cid: number): number =>
    rowTotal(cid) * getPriceForTotal(code, cid);

  const grandTotal = (): number =>
    currencies.reduce((s, c) => s + rowTotalUSD(c.code, c.id), 0);

  const portfolioBreakdown = currencies
    .map((currency) => ({
      id: currency.id,
      code: currency.code,
      total: rowTotal(currency.id),
      totalUSD: rowTotalUSD(currency.code, currency.id),
    }))
    .filter((item) => item.totalUSD > 0);

  const accountTotalUSD = (aid: number): number =>
    currencies.reduce((s, c) => {
      const qty = parseDecimal(getCell(c.id, aid));
      return s + qty * getPriceForTotal(c.code, c.id);
    }, 0);

  return {
    // State
    prices,
    pricesLoading,
    snapshotsLoading,
    saving,
    snapshots,
    selectedDate,
    isEditing,
    isNewSnapshot,
    editingDate,
    newDate,
    accounts,
    currencies,
    snapshotDates,
    todayDate,

    // Setters
    setSelectedDate,
    setIsEditing,
    setIsNewSnapshot,
    setEditingDate,
    setNewDate,
    useLivePrices,
    setUseLivePrices,

    // Actions
    fetchPrices,
    saveSnapshot,
    updateSnapshot,
    updateSnapshotDate,
    cloneSnapshot,
    saveClonedSnapshot,
    cancelEdit,

    // Cell helpers
    getCell,
    setCell,
    rowTotal,
    rowTotalUSD,
    grandTotal,
    accountTotalUSD,
    portfolioBreakdown,
  };
}
