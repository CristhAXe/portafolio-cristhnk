# Cargar un año contable sin datos a medias

> *Cómo diseñé la carga de NEX.IA para que un error no rompa la contabilidad y reintentar no duplique nada.*

## Contenido

1. [Contexto](#contexto)
2. [El problema](#el-problema)
3. [La decisión](#la-decisión)
4. [Cómo funciona por dentro](#cómo-funciona-por-dentro)
5. [Los casos borde](#los-casos-borde)
6. [Resultado](#resultado)
7. [Lo que me llevo](#lo-que-me-llevo)

---

## Contexto

[NEX.IA](../../../portafolio-cristh/proyecto-nexia.html) es un ERP multiempresa para pymes peruanas. Para empezar a usarlo, cada cliente trae su año contable en archivos Excel con el formato de SUNAT. Esa primera carga es la base de todo lo demás: si entra mal, los libros que el sistema genere después también saldrán mal.

## El problema

Una carga contable tiene dos formas de romperse. La primera: falla a mitad de camino y deja **la contabilidad a medias**. La segunda: alguien la vuelve a lanzar para arreglarla y **duplica** lo que ya había entrado. En datos contables, las dos son graves.

| Enfoque | Flujo | Resultado |
| :--- | :--- | :--- |
| **Carga ingenua** | Se leen las filas y se guardan una a una; una fila falla a mitad de camino | Contabilidad a medias; reintentar duplica lo ya guardado |
| **Carga segura** | Dry-run valida todo sin escribir → corregido el archivo, entra en una sola transacción | Datos completos; repetir la carga con el mismo archivo no duplica nada |

## La decisión

Separé la carga en tres garantías. Primero, un **dry-run** que valida la plantilla completa y devuelve todos los errores por hoja y fila, sin escribir nada: el usuario corrige todo de una vez. Segundo, la carga real corre en **una transacción**: o entra todo o no entra nada. Tercero, la carga es **idempotente**: repetirla con el mismo archivo deja el mismo resultado, así que reintentar es seguro.

## Cómo funciona por dentro

El flujo evita mezclar validación con escritura. Primero parseo el archivo en memoria y valido esquema, formatos SUNAT, referencias cruzadas y cuadre contable (`debe == haber`) acumulando todos los errores `(hoja, fila, motivo)`. Solo si la lista sale vacía se abre una transacción en PostgreSQL con SQLAlchemy 2.

Para la idempotencia, cada asiento y comprobante se identifica por su clave natural por empresa (por ejemplo `(company_id, period, doc_type, series, number)`) respaldada por una restricción `UNIQUE` en base de datos y [`INSERT ... ON CONFLICT` de PostgreSQL](https://www.postgresql.org/docs/current/sql-insert.html). Así el reintento no depende de lógica frágil en aplicación: la propia base garantiza que no haya duplicados.

```sql
-- Esquema simplificado (patrón de clave natural + transacción única)
BEGIN;
INSERT INTO accounting_entries (company_id, period, doc_type, series, number, debit, credit)
VALUES (...)
ON CONFLICT (company_id, period, doc_type, series, number) DO NOTHING;
COMMIT; -- Si falla una fila o constraint, ROLLBACK total del año contable
```

> **Trade-offs y límites:** validar el Excel completo en memoria consume RAM proporcional al archivo y una transacción única retiene bloqueos mientras dura la escritura. Para pymes (miles de filas por año fiscal) tarda segundos y simplifica enormemente la consistencia; si el volumen escalara a millones de filas, el siguiente paso sería cargar por lotes a una tabla de *staging* antes del intercambio atómico.

## Los casos borde

Con la contadora y el jefe contable convertimos los requisitos contables en reglas: notas sin factura de origen, diferencias de cambio en dólares y empresas distintas dentro del mismo sistema (sobre la importancia de esa traducción escribí en [Escribir código ya no es lo difícil](../../post/spanish/codigo-facil-entender-dificil.md)). Cada caso quedó cubierto en la suite de **1.143 tests** del proyecto (34 tablas y 134 índices en PostgreSQL).

## Resultado

El año contable de un cliente real se cargó sin datos a medias, y los libros PLE de SUNAT (5.1, 5.3, 6.1, 8.1 y 14.1) pasaron el validador **al primer intento**.

## Lo que me llevo

Con datos contables, la pregunta no es si la carga funciona, sino qué pasa cuando falla a la mitad o cuando alguien la repite.
