# personal-finance

[] Valores actuales de precios no deberia ir al principio. Esto tengo que definirlo mejor, por ahora dejarlo ahi.
[] Snapshots. Eliminar titulo.
[] Tabla invertida: filas cuentas, colmnas monedas.
[] Analisis porfolio seleccionado.
[] Historico gradficos separado

## Migración a Supabase Task Manager

Prisma usa el esquema `personal_finance`. El backup de origen para esta migración es `db_cluster-26-12-2026@17-49-10.backup.gz`. El archivo generado incluye 7 cuentas, 6 monedas y 47 snapshots, con sus IDs y el estado de sus secuencias.

1. En **Connect** del proyecto **Task Manager**, obtené la conexión **Session pooler** (puerto 5432) o la directa. Usá esa cadena PostgreSQL para `psql`, sin los parámetros de Prisma `schema` y `pgbouncer`. Conservá el requisito de SSL. [Conexión a Supabase con psql](https://supabase.com/docs/guides/database/psql)
2. Desde la raíz del proyecto, ejecutá el SQL generado con el usuario `postgres` del destino. `psql` te pedirá la contraseña si usás una cadena sin contraseña.

   ```sh
   psql -X --dbname 'CADENA_DE_CONEXION_DE_TASK_MANAGER' \
     --set ON_ERROR_STOP=1 --file prisma/restore/finance-data.local.sql
   ```

   La migración verifica que existan las tablas esperadas de Task Manager, crea el esquema en una transacción y aborta si el esquema ya existe. Para este traslado usá el archivo SQL con `psql`.

3. Después de que termine con `COMMIT`, configurá `DATABASE_URL` y `DIRECT_URL` con las credenciales de Task Manager y `schema=personal_finance` en ambas. Usá [`.env.example`](.env.example) como plantilla y reiniciá la app o actualizá las variables del despliegue. [Configuración de Prisma en Supabase](https://supabase.com/docs/guides/database/prisma)

Si necesitás generar el SQL de nuevo en una copia del repo, ejecutá:

```sh
node prisma/restore/build.mjs ~/Downloads/db_cluster-26-12-2026@17-49-10.backup.gz
```

Git ignora `prisma/restore/finance-data.local.sql` porque contiene los datos financieros. El generador rechaza sobrescribir un archivo existente.
