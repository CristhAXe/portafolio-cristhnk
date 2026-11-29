# De 5 s a 0,1 s: dejar de calcular en cada petición

> *Por qué los dashboards tardaban 5 segundos y cómo un ETL nocturno con tablas de agregación los bajó a 0,1 s.*

## Contenido

1. [Contexto](#contexto)
2. [El problema](#el-problema)
3. [La decisión](#la-decisión)
4. [Cómo funciona por dentro](#cómo-funciona-por-dentro)
5. [El trade-off](#el-trade-off)
6. [Resultado](#resultado)
7. [Lo que me llevo](#lo-que-me-llevo)

---

## Contexto

Functional Neuro Lab es una plataforma en producción para analizar el estrés laboral. Sus dashboards muestran métricas diarias y semanales. Yo trabajaba en el backend: endpoints REST con FastAPI sobre PostgreSQL.

## El problema

Abrir un dashboard tardaba **5 segundos**. Cada petición recalculaba las métricas desde cero con consultas de varios `JOIN`. El coste no dependía del usuario: era el precio de recalcularlo todo, cada vez.

```text
[Antes — 5 s]
Dashboard ──► API FastAPI ──► PostgreSQL: varios JOIN en cada petición

[Después — 0,1 s]
Dashboard ──► API FastAPI ──► Tablas de agregación ya calculadas
  └─ Fuera de la petición: ETL nocturno ──► llena las tablas diarias y semanales
```

## La decisión

En lugar de afinar la consulta, me pregunté si tenía que ejecutarse dentro de la petición. Un **ETL nocturno** procesa los datos y llena **tablas de agregación diaria y semanal**. Los endpoints FastAPI leen esas tablas ya calculadas: la petición pasa de calcular a leer.

## Cómo funciona por dentro

Las tablas agregadas se diseñaron alrededor del patrón real de lectura del dashboard, con índice compuesto por organización y ventana temporal (`(org_id, bucket_date)`). Así la consulta del endpoint pasa de escanear y unir tablas transaccionales crudas a un escaneo directo por índice sobre unas pocas decenas de filas.

Para que el ETL sea seguro ante reintentos o datos que llegan tarde, recalcula una ventana móvil y persiste con `INSERT ... ON CONFLICT DO UPDATE` dentro de una transacción. Si el job se vuelve a ejecutar por un fallo previo, el resultado final es idéntico y nunca duplica métricas.

```sql
-- Patrón simplificado del ETL nocturno (idempotente por ventana)
INSERT INTO stress_metrics_daily (org_id, bucket_date, avg_score, sample_count)
SELECT org_id, date_trunc('day', recorded_at)::date, AVG(score), COUNT(*)
FROM raw_measurements
WHERE recorded_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY 1, 2
ON CONFLICT (org_id, bucket_date)
DO UPDATE SET avg_score = EXCLUDED.avg_score, sample_count = EXCLUDED.sample_count;
```

## El trade-off

Las tablas se actualizan una vez por noche, así que el dashboard muestra agregados hasta el último proceso del ETL. Para métricas que ya son diarias y semanales, esa frescura era suficiente, y a cambio cada petición pasó de escanear miles de filas con varios `JOIN` a leer unas 30–60 filas preagregadas por índice (**50× menos latencia** y carga constante en PostgreSQL aunque entren decenas de usuarios a la vez).

> **¿Por qué tabla explícita y no una vista materializada?** Un [`REFRESH MATERIALIZED VIEW`](https://www.postgresql.org/docs/current/rules-materializedviews.html) recalcula todo el histórico cada vez. Con una tabla explícita + ventana móvil de 7 días y `ON CONFLICT DO UPDATE` solo recomputamos la última semana, no bloqueamos lecturas y si el job nocturno falla, basta re-ejecutarlo sin riesgo de duplicar cifras. (Más sobre diseñar para costo y escala en [La IA nos dio velocidad](../../post/spanish/ia-velocidad-proposito.md).)

## Resultado

El tiempo de carga de los dashboards pasó de **5 s a 0,1 s (98 % menos)**.

## Lo que me llevo

Antes de optimizar una consulta, pregúntate si tiene que ejecutarse en la petición. A menudo la consulta más rápida es la que calculaste anoche.
