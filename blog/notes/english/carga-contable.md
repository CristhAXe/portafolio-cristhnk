# Loading a fiscal year without half-written data

> *How I designed NEX.IA’s data load so an error doesn’t break the books and a retry doesn’t duplicate anything.*

## Contents

1. [Context](#context)
2. [The problem](#the-problem)
3. [The decision](#the-decision)
4. [How it works under the hood](#how-it-works-under-the-hood)
5. [Edge cases](#edge-cases)
6. [Result](#result)
7. [What I take away](#what-i-take-away)

---

## Context

[NEX.IA](../../../portafolio-cristh/proyecto-nexia.html) is a multi-company ERP for Peruvian small businesses. To get started, each client brings their fiscal year in Excel files using SUNAT’s format. That first load is the foundation for everything else: if it goes in wrong, every book the system generates afterwards will be wrong too.

## The problem

An accounting load can break in two ways. First: it fails halfway and leaves **half-written books**. Second: someone runs it again to fix it and **duplicates** what was already in. With accounting data, both are serious.

| Approach | Flow | Result |
| :--- | :--- | :--- |
| **Naive load** | Rows are read and saved one by one; a faulty row fails halfway through | Half-written books; retrying duplicates what was already saved |
| **Safe load** | Dry-run validates everything without writing → once fixed, runs in one transaction | Complete data; repeating the load with the same file duplicates nothing |

## The decision

I split the load into three guarantees. First, a **dry-run** that validates the whole template and returns every error per sheet and row, without writing anything: the user fixes everything at once. Second, the real load runs in **one transaction**: all or nothing. Third, the load is **idempotent**: repeating it with the same file leaves the same result, so retrying is safe.

## How it works under the hood

The pipeline keeps validation strictly separate from writes. First, the workbook is parsed in memory to validate schema, SUNAT formats, cross-references and balanced entries (`debit == credit`), collecting every `(sheet, row, reason)` error. Only when the error list is empty does it open a single PostgreSQL transaction via SQLAlchemy 2.

For idempotency, each entry and document is keyed by a deterministic natural key per tenant (e.g. `(company_id, period, doc_type, series, number)`) backed by a database `UNIQUE` constraint and [PostgreSQL’s `INSERT ... ON CONFLICT`](https://www.postgresql.org/docs/current/sql-insert.html). Retries do not rely on brittle application-level checks: PostgreSQL itself enforces duplicate prevention.

```sql
-- Simplified pattern (natural key + single atomic transaction)
BEGIN;
INSERT INTO accounting_entries (company_id, period, doc_type, series, number, debit, credit)
VALUES (...)
ON CONFLICT (company_id, period, doc_type, series, number) DO NOTHING;
COMMIT; -- Any row or constraint failure triggers a full ROLLBACK
```

> **Trade-offs and limits:** validating the full workbook in memory uses RAM proportional to file size, and a single transaction holds locks for the duration of the write. For SMBs (thousands of rows per fiscal year) it finishes in seconds and keeps consistency simple; at millions of rows, the next step would be chunked ingestion into a staging table before an atomic swap.

## Edge cases

With the accountant and the head accountant we turned accounting requirements into rules: notes without a source invoice, USD exchange differences and different companies within the same system (I wrote more about that translation in [Writing code is no longer the hard part](../../post/english/codigo-facil-entender-dificil.md)). Every case was covered in the project’s **1,143-test** suite (34 tables and 134 indexes in PostgreSQL).

## Result

A real client’s fiscal year was loaded without half-written data, and the SUNAT PLE books (5.1, 5.3, 6.1, 8.1 and 14.1) passed the validator **on the first attempt**.

## What I take away

With accounting data, the question isn’t whether the load works, but what happens when it fails halfway or someone runs it again.
