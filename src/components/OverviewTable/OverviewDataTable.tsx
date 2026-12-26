"use client";

import React from "react";
import type { Account, Currency } from "./types";
import { formatNumber, formatInteger } from "./utils";

interface OverviewDataTableProps {
  accounts: Account[];
  currencies: Currency[];
  selectedDate: string | null;
  isEditing: boolean;
  getCell: (cid: number, aid: number) => string;
  setCell: (cid: number, aid: number, value: string) => void;
  rowTotal: (cid: number) => number;
  rowTotalUSD: (code: string, cid: number) => number;
  accountTotalUSD: (aid: number) => number;
  grandTotal: () => number;
}

/** Currencies whose quantity is shown in parentheses below the USD value */
const SHOW_QTY_CODES = new Set(["BTC", "ETH"]);

export function OverviewDataTable({
  accounts,
  currencies,
  selectedDate,
  isEditing,
  getCell,
  setCell,
  rowTotal,
  rowTotalUSD,
  accountTotalUSD,
  grandTotal,
}: OverviewDataTableProps) {
  const isDisabled = !!selectedDate && !isEditing;

  return (
    <div className="overflow-x-auto w-full">
      <table className="text-sm w-full">
        <thead>
          <tr className="border-b">
            <th className="px-2 py-2 text-left font-semibold w-28">Cuenta</th>
            {currencies.map((c) => (
              <th
                key={c.id}
                className="px-1 py-2 text-center font-semibold w-24"
              >
                {c.code}
              </th>
            ))}
            <th className="px-2 py-2 text-center font-semibold w-28">
              Total USD
            </th>
          </tr>
        </thead>
        <tbody>
          {!accounts.length ? (
            <tr>
              <td
                colSpan={currencies.length + 2}
                className="px-4 py-8 text-center text-muted-foreground"
              >
                No hay cuentas seleccionadas
              </td>
            </tr>
          ) : (
            <>
              {/* Account rows */}
              {accounts.map((a) => (
                <tr key={a.id} className="border-b hover:bg-muted/20">
                  <td className="px-2 py-1 font-medium">{a.name}</td>
                  {currencies.map((c) => (
                    <td key={c.id} className="px-1 py-1">
                      <input
                        type="text"
                        value={getCell(c.id, a.id)}
                        onChange={(e) => setCell(c.id, a.id, e.target.value)}
                        disabled={isDisabled}
                        title={`${c.code} en ${a.name}`}
                        className="w-full h-7 px-1 text-center text-sm font-mono bg-transparent focus:outline-none focus:bg-muted/30 rounded disabled:opacity-60"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1 text-center font-mono font-semibold">
                    ${formatInteger(accountTotalUSD(a.id))}
                  </td>
                </tr>
              ))}

              {/* Total USD row */}
              <tr className="border-t-2 font-bold">
                <td className="px-2 py-2">Total USD</td>
                {currencies.map((c) => {
                  const usd = rowTotalUSD(c.code, c.id);
                  const qty = rowTotal(c.id);
                  const showQty = SHOW_QTY_CODES.has(c.code);

                  return (
                    <td
                      key={c.id}
                      className="px-2 py-2 text-center align-top font-mono"
                    >
                      <div>${formatInteger(usd)}</div>
                      {showQty && qty > 0 && (
                        <div className="text-xs text-muted-foreground font-normal">
                          ({formatNumber(qty, 2, 8)})
                        </div>
                      )}
                    </td>
                  );
                })}
                <td className="px-2 py-2 text-center align-top font-mono text-lg font-bold">
                  ${formatInteger(grandTotal())}
                </td>
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}
