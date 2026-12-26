"use client";

import React from "react";
import { Card, CardContent } from "@/ui/card";
import { Button } from "@/ui/button";
import { RefreshIcon } from "./Icons";
import { formatInteger } from "./utils";
import type { Prices } from "./types";

interface PriceBarProps {
  prices: Prices;
  loading: boolean;
  onRefresh: () => void;
}

export function PriceBar({ prices, loading, onRefresh }: PriceBarProps) {
  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center justify-end gap-6">
          <span className="text-sm text-muted-foreground">
            USDT/ARS:{" "}
            <span className="font-mono font-semibold">
              {loading
                ? "..."
                : prices.arsPerUsdt > 0
                  ? `$${formatInteger(prices.arsPerUsdt)}`
                  : "-"}
            </span>
          </span>
          <span className="text-sm text-muted-foreground">
            BTC:{" "}
            <span className="font-mono font-semibold">
              {loading ? "..." : `$${formatInteger(prices.BTC)}`}
            </span>
          </span>
          <span className="text-sm text-muted-foreground">
            ETH:{" "}
            <span className="font-mono font-semibold">
              {loading ? "..." : `$${formatInteger(prices.ETH)}`}
            </span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshIcon
              className={loading ? "animate-spin h-4 w-4" : "h-4 w-4"}
            />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
