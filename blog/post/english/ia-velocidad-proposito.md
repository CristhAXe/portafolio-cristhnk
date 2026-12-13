# AI gave us speed. The differentiator is what we do with that time

> *Extended version of my LinkedIn post: why building an MVP in 48 hours is no longer a competitive moat, how software economics shift, and how to redesign engineering and user-interaction workflows when writing code is no longer the bottleneck.*

## Contents

1. [The 48-hour MVP trap](#1-the-48-hour-mvp-trap)
2. [Speed vs. direction: where the saved time actually goes](#2-speed-vs-direction-where-the-saved-time-actually-goes)
3. [The real cost AI won’t calculate for you](#3-the-real-cost-ai-wont-calculate-for-you)
4. [User interaction flow: generic app vs. purposeful app](#4-user-interaction-flow-generic-app-vs-purposeful-app)
5. [My engineering workflow with AI agents](#5-my-engineering-workflow-with-ai-agents)
6. [Five questions before opening the editor](#6-five-questions-before-opening-the-editor)
7. [Conclusion](#7-conclusion)

---

## 1. The 48-hour MVP trap

Today you can build an app with AI in a couple of days: authentication, database, dashboard, payments and deployment. You click through the main flows and *almost everything works*.

That is remarkable. Just a few years ago the same scope took weeks and an entire team.

But there is a quiet side effect: **when the cost of generating code drops near zero, the market floods with generic apps**. Identical interfaces, thoughtless flows, clones nobody asked for, and products that break the moment a real user steps off the happy path.

Building the app you always wanted and trying to sell it is fine. For me, though, the real upside of coding faster is different: **it gives you back time to think about costs, edge cases and the actual idea**.

I don’t mean inventing something that has never existed. I mean building software that feels alive, makes sense, and solves a concrete problem for real people.

---

## 2. Speed vs. direction: where the saved time actually goes

When code comes out fast, the temptation is to ship *more features*. That usually creates accelerated technical debt and zero retention. The alternative is **reinvesting the time saved** into what AI cannot decide for you: understanding the user, modeling unit economics, and designing invariants.

```mermaid
flowchart LR
    subgraph A["Fast path (Generic app)"]
        A1[Vague idea] --> A2[Massive prompt]
        A2 --> A3[48h MVP]
        A3 --> A4[Nobody uses it / breaks in prod]
    end

    subgraph B["Purposeful path (Reliable software)"]
        B1[Measurable real pain] --> B2[Cost model & limits]
        B2 --> B3[Invariants & UX design]
        B3 --> B4[Agents accelerate coding]
        B4 --> B5[Tests + manual review]
        B5 --> B6[Useful, sustainable app]
    end
```

### Direct comparison

| Dimension | 48h generic app | Purposeful app |
| :--- | :--- | :--- |
| **Focus of saved time** | More screens and shallow features | Problem clarity, costs and edge cases |
| **Architecture** | Everything on the request path; no caps | Clear separation of reads, queues and cache |
| **Real errors** | `500 Internal Server Error` or half-written state | Upfront validation, rollback and clear feedback |
| **Cost per user** | Unknown until the bill arrives | Bounded with token and query budgets |
| **Retention** | 2-minute curiosity | Solves a real workflow cleanly |

---

## 3. The real cost AI won’t calculate for you

An AI-generated MVP looks great with **1 user and 20 rows in the database**. The hit arrives with **500 concurrent users** or a real production file:

> **Hypothetical example, not a measurement.** 500 users × 20 daily requests × 3,000 tokens per request equals 30 million tokens a day. If the cache serves 60% without calling the model and the rest use the same average number of tokens, that leaves 4,000 calls × 3,000 tokens = 12 million a day. To estimate cost, price input and output separately and add the cost of caching.

1. **Unbounded inference cost:** calling the most expensive model on every action without cache or per-user limits.
2. **`N+1` queries or heavy `JOIN`s on every request:** works locally and takes 5 seconds in production.
3. **No idempotency:** a double click or network retry duplicates charges, records or paid API calls.

### Flow diagram: naive request vs. bounded request

```text
[Naive request — expensive and brittle]
User ──► API ──► 4 DB JOINs (3s) ──► Uncached LLM ($$$) ──► Slow response / timeout

[Designed request — cheap and predictable]
User ──► API ──► Rate limit + Idempotency-Key
                   │
                   ├──► Cache / Rollup table (10ms) ──► Immediate response
                   │
                   └──► Only on miss: Queue / Budgeted LLM ──► Persist result
```

### Code example (Python / FastAPI): bounding cost and idempotency

```python
from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class CostBudget:
    max_output_tokens: int = 600
    daily_limit_usd: Decimal = Decimal("0.25")


def execute_ai_action(user_id: str, idempotency_key: str, payload: str, repo, llm):
    # 1. Reuse a previously saved result
    if cached := repo.get_by_idempotency_key(user_id, idempotency_key):
        return cached

    # 2. Protect unit economics before calling external APIs
    if repo.get_daily_spend(user_id) >= CostBudget.daily_limit_usd:
        raise BudgetExceededError("Daily budget reached; retry tomorrow or upgrade.")

    # 3. Bounded call + atomic persistence of result and spend
    result = llm.complete(payload, max_tokens=CostBudget.max_output_tokens)
    repo.save_result_and_spend_atomically(user_id, idempotency_key, result)
    return result
```

The 600-token limit only applies to output. This example reuses saved results, but two simultaneous requests could call the model before the first result is saved. Checking past spending also cannot guarantee that the next call will stay within budget. Another example of idempotency: [NEX.IA’s fiscal-year loader](../../notes/english/carga-contable.md).

> **Trade-off — when IS a 48h generic app worth it?** When the goal is validating demand with 5 real users or shipping in a hackathon, knowing upfront that the code is throwaway. The mistake isn’t prototyping fast; it’s mistaking a prototype for a production system.

---

## 4. User interaction flow: generic app vs. purposeful app

A product feels alive not because of flashy animations, but because of **how it behaves when something goes wrong or when the user hesitates**.

```mermaid
sequenceDiagram
    actor U as Real user
    participant UI as Frontend
    participant API as Backend (FastAPI)
    participant DB as PostgreSQL

    U->>UI: Uploads file with 2 faulty rows
    UI->>API: POST /import?dry_run=true
    API-->>UI: 200 OK { errors: [{ row: 14, field: "RUC" }, { row: 89, field: "amount" }] }
    UI-->>U: Shows exact errors before touching real data

    U->>UI: Fixes those 2 rows and confirms
    UI->>API: POST /import (Idempotency-Key: abc-123)
    API->>DB: BEGIN -> INSERT ... ON CONFLICT DO NOTHING -> COMMIT
    DB-->>API: OK (atomic transaction)
    API-->>UI: 201 Created { imported: 412, skipped: 0 }
    UI-->>U: Clear confirmation + useful next step
```

### What the user experiences

- **Generic app:** uploads file → endless spinner → *"Something went wrong"* → half the data was written → retries and duplicates everything → never comes back.
- **Purposeful app:** upfront dry-run without writing → clear row-level errors → safe confirmation → idempotent retry → real trust.

---

## 5. My engineering workflow with AI agents

Orchestrating AI agents (Claude, Cursor) makes repetitive coding much faster, yet **design and production accountability remain mine**:

```text
1. Real problem and concrete user
        │
        ▼
2. System invariants (what can NEVER break) + cost budget
        │
        ▼
3. Short spec and scoped delegation to the AI agent
        │
        ▼
4. Tests (happy path + edge/failure cases) + line-by-line review
        │
        ▼
5. Production + observability + real user feedback
```

My rule of thumb is simple: **if I cannot explain why a block of code exists or what happens when it fails halfway, it does not merge to `main`.**

---

## 6. Five questions before opening the editor

1. **Who exactly is this for?** If the answer is “everyone,” it probably solves nobody’s pain.
2. **What happens if it fails halfway or the user double-clicks?** Design atomicity and idempotency from day one.
3. **What does it cost to serve 1,000 active users?** Estimate DB, storage and tokens before launching.
4. **What has to happen on the request path and what can run offline?** Often the biggest optimization is not computing live.
5. **Why would someone come back tomorrow?** If the answer is only AI novelty, the product doesn’t have a purpose yet.

---

## 7. Conclusion

AI democratized execution speed. Almost anyone can ship an MVP in a weekend now.

That is precisely why **speed stopped being the differentiator**. What sets engineers apart is judgment: using the time AI gives back to model costs properly, care for the details that build trust, and build purposeful software for real people.

### References

- [Building Effective Agents — Anthropic](https://www.anthropic.com/research/building-effective-agents)
- [Agents — Chip Huyen](https://huyenchip.com/2025/01/07/agents.html)
