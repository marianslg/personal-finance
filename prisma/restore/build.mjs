import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'

const [backupPath] = process.argv.slice(2)
if (!backupPath) {
  throw new Error('Uso: node prisma/restore/build.mjs /ruta/backup-finanzas.gz')
}

const backup = gunzipSync(readFileSync(backupPath)).toString('utf8')
const lines = backup.split(/\r?\n/)
const tables = {
  Account: 'id, name, "createdAt", "snapshotPosition", "snapshotVisible"',
  Currency: 'id, code, name, "snapshotPosition", "snapshotVisible"',
  Snapshot: 'id, "accountId", "currencyId", notes, "pricePerUnitUSD", quantity, "snapshotDate"',
}
const statements = [readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')]
const counts = {}

for (const [table, columns] of Object.entries(tables)) {
  const sourceHeader = `COPY public."${table}" (${columns}) FROM stdin;`
  const start = lines.indexOf(sourceHeader)
  if (start === -1 || start !== lines.lastIndexOf(sourceHeader)) {
    throw new Error(`Se esperaba un único bloque COPY para ${table}`)
  }

  const end = lines.indexOf('\\.', start + 1)
  if (end === -1) {
    throw new Error(`El bloque COPY de ${table} está incompleto`)
  }

  const sequencePrefix = `SELECT pg_catalog.setval('public."${table}_id_seq"', `
  const sequenceLines = lines.filter(line => line.startsWith(sequencePrefix))
  const sequenceState = sequenceLines[0]?.slice(sequencePrefix.length)
  if (sequenceLines.length !== 1 || !/^[0-9]+, (true|false)\);$/.test(sequenceState)) {
    throw new Error(`Estado de secuencia inválido para ${table}`)
  }

  counts[table] = end - start - 1
  statements.push(
    sourceHeader.replace('COPY public.', 'COPY personal_finance.'),
    ...lines.slice(start + 1, end + 1),
    `SELECT pg_catalog.setval('personal_finance."${table}_id_seq"', ${sequenceState}`,
  )
}

statements.push('COMMIT;', '')
const output = new URL('./finance-data.local.sql', import.meta.url)
writeFileSync(output, statements.join('\n'), { flag: 'wx', mode: 0o600 })
console.log(counts)
