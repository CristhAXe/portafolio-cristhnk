# From 5s to 0.1s: stop computing on every request

> *Why the dashboards took 5 seconds and how a nightly ETL with aggregation tables brought them down to 0.1s.*

## Contents

1. [Context](#context)
2. [The problem](#the-problem)
3. [The decision](#the-decision)
4. [How it works under the hood](#how-it-works-under-the-hood)
5. [The trade-off](#the-trade-off)
6. [Result](#result)
7. [What I take away](#what-i-take-away)

---

## Context

Functional Neuro Lab is a production platform for workplace-stress analysis. Its dashboards show daily and weekly metrics. I worked on the backend: REST endpoints with FastAPI over PostgreSQL.

## The problem

Opening a dashboard took **5 seconds**. Every request recomputed the metrics from scratch with multi-`JOIN` queries. The cost did not depend on the user: it was the price of recomputing everything, every time.

```text
[Before — 5s]
Dashboard ──► FastAPI API ──► PostgreSQL: multi-JOIN on every request

[After — 0.1s]
Dashboard ──► FastAPI API ──► Precomputed aggregation tables
  └─ Outside the request: nightly ETL ──► fills the daily and weekly tables
```

## The decision

Instead of tuning the query, I questioned whether it had to run inside the request at all. A **nightly ETL** processes the data and fills **daily and weekly aggregation tables**. The FastAPI endpoints read those precomputed tables: the request goes from computing to reading.

## How it works under the hood

The rollup tables were modeled around the dashboard’s actual read pattern, indexed by organization and time bucket (`(org_id, bucket_date)`). The API query shifts from scanning and joining raw event tables to a direct index scan over a few dozen pre-aggregated rows.

To keep the nightly job safe against retries or late-arriving records, it recomputes a rolling window and writes via `INSERT ... ON CONFLICT DO UPDATE` inside a transaction. Re-running a failed job produces the exact same numbers without duplicating rows.

```sql
-- Simplified nightly ETL pattern (idempotent rolling window)
INSERT INTO stress_metrics_daily (org_id, bucket_date, avg_score, sample_count)
SELECT org_id, date_trunc('day', recorded_at)::date, AVG(score), COUNT(*)
FROM raw_measurements
WHERE recorded_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY 1, 2
ON CONFLICT (org_id, bucket_date)
DO UPDATE SET avg_score = EXCLUDED.avg_score, sample_count = EXCLUDED.sample_count;
```

## The trade-off

The tables are refreshed once per night, so the dashboard shows aggregates up to the last ETL run. For metrics that are already daily and weekly, that freshness was enough, and in exchange every request went from scanning thousands of rows across multi-`JOIN`s to reading ~30–60 indexed rollup rows (**50× lower latency** and flat PostgreSQL load even under concurrent users).

> **Why an explicit rollup table instead of a materialized view?** A [`REFRESH MATERIALIZED VIEW`](https://www.postgresql.org/docs/current/rules-materializedviews.html) recomputes the entire history on every run. With an explicit table + 7-day rolling window and `ON CONFLICT DO UPDATE`, we only recompute the last week, never block readers, and if the nightly job fails we can safely re-run it without duplicating numbers. (More on designing for cost and scale in [AI gave us speed](../../post/english/ia-velocidad-proposito.md).)

## Result

Dashboard load time went from **5s to 0.1s (98% less)**.

## What I take away

Before optimizing a query, ask whether it needs to run on the request path. Often the fastest query is the one you computed last night.
