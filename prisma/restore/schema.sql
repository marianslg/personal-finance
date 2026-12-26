BEGIN;
SET LOCAL search_path = pg_catalog;

DO $$
BEGIN
    IF to_regclass('public.tasks') IS NULL
        OR to_regclass('public.projects') IS NULL
        OR to_regclass('public.work_sessions') IS NULL THEN
        RAISE EXCEPTION 'El destino no tiene las tablas esperadas de Task Manager';
    END IF;
END
$$;

CREATE SCHEMA personal_finance;
REVOKE ALL ON SCHEMA personal_finance FROM PUBLIC;

CREATE TABLE personal_finance."Account" (
    id serial PRIMARY KEY,
    name text NOT NULL,
    "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "snapshotPosition" integer,
    "snapshotVisible" boolean NOT NULL DEFAULT true
);

CREATE TABLE personal_finance."Currency" (
    id serial PRIMARY KEY,
    code text NOT NULL,
    name text NOT NULL,
    "snapshotPosition" integer,
    "snapshotVisible" boolean NOT NULL DEFAULT true
);

CREATE UNIQUE INDEX "Currency_code_key" ON personal_finance."Currency" (code);

CREATE TABLE personal_finance."Snapshot" (
    id serial PRIMARY KEY,
    "accountId" integer NOT NULL,
    "currencyId" integer NOT NULL,
    notes text,
    "pricePerUnitUSD" numeric(30,10) NOT NULL,
    quantity numeric(30,10) NOT NULL,
    "snapshotDate" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Snapshot_accountId_fkey" FOREIGN KEY ("accountId")
        REFERENCES personal_finance."Account" (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT "Snapshot_currencyId_fkey" FOREIGN KEY ("currencyId")
        REFERENCES personal_finance."Currency" (id) ON UPDATE CASCADE ON DELETE RESTRICT
);
