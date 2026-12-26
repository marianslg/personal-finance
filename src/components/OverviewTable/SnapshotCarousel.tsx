"use client";

import React, { useRef } from "react";
import { CardContent } from "@/ui/card";
import { Card } from "@/ui/card";
import { ChevronLeft, ChevronRight } from "./Icons";
import { formatDate } from "./utils";

interface SnapshotCarouselProps {
  dates: string[];
  selected: string | null;
  onSelect: (date: string | null) => void;
  loading?: boolean;
}

export function SnapshotCarousel({
  dates,
  selected,
  onSelect,
  loading,
}: SnapshotCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: dir === "left" ? -200 : 200,
        behavior: "smooth",
      });
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="p-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
            Snapshots:
          </span>
          {loading ? (
            <div className="flex gap-2 flex-1">
              <div className="h-8 w-16 bg-muted rounded-md animate-pulse" />
              <div className="h-8 w-24 bg-muted rounded-md animate-pulse" />
              <div className="h-8 w-24 bg-muted rounded-md animate-pulse" />
              <div className="h-8 w-24 bg-muted rounded-md animate-pulse" />
            </div>
          ) : (
            <>
              <button
                onClick={() => scroll("left")}
                className="p-1 hover:bg-muted rounded"
                title="Anterior"
              >
                <ChevronLeft />
              </button>
              <div
                ref={scrollRef}
                className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
              >
                {dates.map((date) => (
                  <button
                    key={date}
                    onClick={() => onSelect(date)}
                    className={`px-3 py-1.5 text-sm rounded-md whitespace-nowrap transition-colors ${
                      selected === date
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    {formatDate(date)}
                  </button>
                ))}
              </div>
              <button
                onClick={() => scroll("right")}
                className="p-1 hover:bg-muted rounded"
                title="Siguiente"
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
