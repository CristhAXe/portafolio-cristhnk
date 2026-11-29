# Writing code is no longer the hard part. Understanding the problem is

> *Extended version of my LinkedIn post: why AI made writing code cheap but did not solve software’s real bottleneck—turning what people ask for into a system that truly solves their domain.*

## Contents

1. [What changed with AI (and what didn’t)](#1-what-changed-with-ai-and-what-didnt)
2. [Anatomy of “I want a report”](#2-anatomy-of-i-want-a-report)
3. [Building in a domain you don’t know](#3-building-in-a-domain-you-dont-know)
4. [From ambiguous request to verifiable code contract](#4-from-ambiguous-request-to-verifiable-code-contract)
5. [Conversation flow: business, engineering and system](#5-conversation-flow-business-engineering-and-system)
6. [Checklist before writing a single line](#6-checklist-before-writing-a-single-line)
7. [Conclusion](#7-conclusion)

---

## 1. What changed with AI (and what didn’t)

I feel like writing code is no longer the hard part. It used to be: memorizing syntax, fighting boilerplate, configuring migrations and wiring services took hours or days. Today, with AI, writing and shipping code gets faster every month.

The truly hard part—and I think it always was—is **turning what people ask for into what the system actually does**.

If requirements aren’t clear, you can have spotless code, green tests, clean architecture, and still **solve nothing**.

```mermaid
flowchart LR
    subgraph X["Without understanding the domain"]
        X1["'I want a report'"] --> X2[Spotless AI code]
        X2 --> X3[Fast delivery]
        X3 --> X4[Doesn't fit business / rework]
    end

    subgraph Y["Understanding the problem first"]
        Y1["'I want a report'"] --> Y2[Which data, who, when & why]
        Y2 --> Y3[Edge cases & domain rules]
        Y3 --> Y4[Contract + domain tests]
        Y4 --> Y5[AI-assisted code]
        Y5 --> Y6[Solves a real problem]
    end
```

---

## 2. Anatomy of “I want a report”

A real request rarely arrives as a technical spec. It arrives as a short sentence: *“I want a sales report”* or *“I need monthly closings.”*

To the person asking, it feels obvious because they live the domain every day. To the system, that single sentence leaves at least six critical gaps:

```text
Human request: "I want a report"
        │
        ├──► 1. Which exact data? (gross, net, taxes, credit notes?)
        ├──► 2. Where does it come from? (one table, multi-tenant, external files?)
        ├──► 3. Who uses it & permissions? (management, accounting, auditors?)
        ├──► 4. What decision does it drive? (tax filing, billing, monitoring?)
        ├──► 5. What freshness is needed? (real-time or nightly rollup?)
        └──► 6. What about edge cases? (USD fx, voided docs, missing invoices?)
```

Skipping these questions and jumping straight into code is the fastest way to build the wrong system at maximum speed.

---

## 3. Building in a domain you don’t know

The hardest challenge is building software for an industry you don’t know yet: accounting, healthcare, logistics, finance. They have their own vocabulary, legal exceptions and rules that never show up in framework tutorials.

On NEX.IA (34 tables, 134 indexes and 1,143 tests), I sat down with the accountant and head accountant before touching tables or endpoints. A credit note without a source invoice or a USD exchange difference isn’t a “weird bug”—it’s daily operations. Spending **2 hours** clarifying those rules saved weeks of reworking migrations, queries and tests, and let all 5 SUNAT PLE books pass validation on the first attempt (covered in [Loading a fiscal year without half-written data](../../notes/english/carga-contable.md)).

> **Trade-off — when NOT to over-specify?** Understanding the problem doesn’t mean writing a 40-page spec before coding. If you’ve spent half a day debating hypotheticals without real data, you’re in analysis paralysis: ask for 3 real examples (including a messy one), write a small typed contract, and validate with a quick prototype.

---

## 4. From ambiguous request to verifiable code contract

Before delegating implementation to an AI agent, I **translate business agreements into an explicit contract** (types, invariants and edge cases). Once the contract is clear, the code almost writes itself.

```python
from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, model_validator

class ReportRequest(BaseModel):
    company_id: str
    period_start: date
    period_end: date
    currency: Literal["PEN", "USD"] = "PEN"
    include_voided: bool = False
    purpose: Literal["sunat_ple", "internal_audit"] = Field(
        description="Defines rounding rules and which documents are included."
    )

    @model_validator(mode="after")
    def validate_period(self) -> "ReportRequest":
        if self.period_end < self.period_start:
            raise ValueError("period_end cannot precede period_start")
        return self
```

Walking through these fields with stakeholders surfaces hidden rules immediately (*“oh, for SUNAT voided invoices must still appear with zero amount”*). Catching that before coding saves weeks of rework.

---

## 5. Conversation flow: business, engineering and system

```mermaid
sequenceDiagram
    actor N as Domain expert
    actor D as Software Engineer
    participant S as System / Tests

    N->>D: "I want a monthly report"
    D->>N: What decision does it drive? What about voided docs or USD?
    N-->>D: Real rules + Excel examples
    D->>S: Models contract + real edge-case tests
    S-->>D: Failing tests (executable spec)
    D->>S: Implements query/endpoint (AI-assisted)
    S-->>D: Green tests
    D->>N: Validates output against a real business case
```

---

## 6. Checklist before writing a single line

1. **Can I explain the user’s workflow without technical jargon?** If not, I don’t understand it yet.
2. **Do I have at least 3 real examples (including a messy edge case)?** Real spreadsheets beat ten pages of abstract specs.
3. **Who pays the cost if this data is wrong?** That determines validation, auditing and idempotency.
4. **What human decision changes because of this screen or report?** If none, it probably shouldn’t be built.

---

## 7. Conclusion

In the end, the purpose of software has always been the same: **solving real problems**. And to solve them, you have to understand them first.

AI makes writing code faster every month; our value as engineers is closing the gap between what people need and what the system guarantees. That is building software with purpose.

### References

- [Pydantic](https://docs.pydantic.dev/latest/)
- [Domain-Driven Design Reference — Eric Evans](https://www.domainlanguage.com/ddd/reference/)
