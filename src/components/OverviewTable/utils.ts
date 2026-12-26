/** Map de monedas cuyo precio es fijo en USD */
export const USD_PRICES: Record<string, number> = {
  USD: 1,
  USDT: 1,
  USDC: 1,
  DAI: 1,
};

/** Detecta variantes de códigos para Pesos argentinos */
export const isArsCurrency = (code: string): boolean => {
  const normalized = code.trim().toUpperCase();
  return normalized === "ARS" || normalized === "PESOS" || normalized === "PESO";
};

/** Formatea un número con decimales (formato alemán: 1.234,56) */
export const formatNumber = (value: number, min = 2, max?: number): string =>
  value === 0
    ? ""
    : value.toLocaleString("de-DE", {
        minimumFractionDigits: min,
        maximumFractionDigits: max ?? min,
      });

/** Formatea un número como entero con separador de miles */
export const formatInteger = (value: number): string =>
  Math.round(value).toLocaleString("de-DE");

/** Parsea un string en formato alemán (1.234,56) a número */
export const parseDecimal = (value: string): number => {
  const normalized = value.replace(/\./g, "").replace(",", ".");
  return parseFloat(normalized) || 0;
};

/** Formatea un valor numérico para mostrar en inputs (coma como separador decimal) */
export const formatForInput = (value: string | number): string => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || num === 0) return "";
  return num.toString().replace(".", ",");
};

/** Formatea una fecha ISO a formato legible (ej: "01 mar 2025") */
export const formatDate = (date: string): string => {
  const d = new Date(date);
  return d.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
