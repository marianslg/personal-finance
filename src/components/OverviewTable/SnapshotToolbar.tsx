"use client";

import React from "react";
import { Button } from "@/ui/button";
import { SaveIcon, EditIcon, CopyIcon, CalendarIcon } from "./Icons";
import { formatDate } from "./utils";

interface SnapshotToolbarProps {
  selectedDate: string | null;
  isEditing: boolean;
  isNewSnapshot: boolean;
  saving: boolean;
  editingDate: boolean;
  newDate: string;
  onSaveSnapshot: () => void;
  onUpdateSnapshot: () => void;
  onSaveClonedSnapshot: () => void;
  onClone: () => void;
  onEdit: () => void;
  onCancelEdit: () => void;
  onEditDate: () => void;
  onUpdateDate: () => void;
  onCancelDateEdit: () => void;
  onNewDateChange: (value: string) => void;
}

export function SnapshotToolbar({
  selectedDate,
  isEditing,
  isNewSnapshot,
  saving,
  editingDate,
  newDate,
  onSaveSnapshot,
  onUpdateSnapshot,
  onSaveClonedSnapshot,
  onClone,
  onEdit,
  onCancelEdit,
  onEditDate,
  onUpdateDate,
  onCancelDateEdit,
  onNewDateChange,
}: SnapshotToolbarProps) {
  return (
    <div className="flex flex-row items-center justify-between">
      {/* Título + editor de fecha */}
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold leading-none tracking-tight">
          {selectedDate
            ? `Snapshot - ${formatDate(selectedDate)}`
            : "Overview - Actual"}
        </h3>
        {selectedDate && !editingDate && (
          <Button onClick={onEditDate} size="sm" variant="ghost">
            <CalendarIcon className="h-4 w-4" />
          </Button>
        )}
        {editingDate && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={newDate}
              onChange={(e) => onNewDateChange(e.target.value)}
              className="px-2 py-1 text-sm border rounded"
              title="Nueva fecha del snapshot"
            />
            <Button onClick={onUpdateDate} disabled={saving} size="sm">
              {saving ? "..." : "OK"}
            </Button>
            <Button onClick={onCancelDateEdit} size="sm" variant="ghost">
              ✕
            </Button>
          </div>
        )}
      </div>

      {/* Acciones */}
      {selectedDate ? (
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                onClick={onCancelEdit}
                size="sm"
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                onClick={isNewSnapshot ? onSaveClonedSnapshot : onUpdateSnapshot}
                disabled={saving}
                size="sm"
              >
                <SaveIcon className="h-4 w-4 mr-2" />
                {saving ? "Guardando..." : "Guardar"}
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={onClone}
                size="sm"
                variant="outline"
                title="Clonar snapshot a hoy"
              >
                <CopyIcon className="h-4 w-4 mr-2" />
                Clonar
              </Button>
              <Button onClick={onEdit} size="sm">
                <EditIcon className="h-4 w-4 mr-2" />
                Editar
              </Button>
            </>
          )}
        </div>
      ) : (
        <Button onClick={onSaveSnapshot} disabled={saving} size="sm">
          <SaveIcon className="h-4 w-4 mr-2" />
          {saving ? "Guardando..." : "Guardar Snapshot"}
        </Button>
      )}
    </div>
  );
}
