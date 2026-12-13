# La IA nos dio velocidad. El diferenciador es qué hacemos con ese tiempo

> *Versión extendida de mi publicación en LinkedIn: por qué construir un MVP en 48 horas ya no es ventaja competitiva, cómo cambia la economía del software y cómo rediseñar el flujo de ingeniería e interacción con usuarios cuando escribir código deja de ser el cuello de botella.*

## Contenido

1. [La trampa del MVP en 48 horas](#1-la-trampa-del-mvp-en-48-horas)
2. [Velocidad vs. dirección: dónde se va realmente el tiempo](#2-velocidad-vs-dirección-dónde-se-va-realmente-el-tiempo)
3. [El costo real que la IA no te calcula sola](#3-el-costo-real-que-la-ia-no-te-calcula-sola)
4. [Flujo de interacción de usuarios: app genérica vs. app con vida](#4-flujo-de-interacción-de-usuarios-app-genérica-vs-app-con-vida)
5. [Mi flujo de ingeniería con agentes de IA](#5-mi-flujo-de-ingeniería-con-agentes-de-ia)
6. [Cinco preguntas antes de abrir el editor](#6-cinco-preguntas-antes-de-abrir-el-editor)
7. [Conclusión](#7-conclusión)

---

## 1. La trampa del MVP en 48 horas

Hoy puedes construir una aplicación con IA en un par de días: autenticación, base de datos, dashboard, pagos y despliegue. La pruebas, haces clic en los botones principales y *casi todo funciona*.

Eso es increíble. Hace apenas unos años ese mismo alcance tomaba semanas de trabajo y un equipo entero.

Pero hay un efecto secundario silencioso: **cuando el costo de producir código cae cerca de cero, el mercado se inunda de apps genéricas**. Interfaces idénticas, flujos sin fricción pensada, clones de herramientas existentes que nadie pidió y productos que se rompen en cuanto un usuario real hace algo fuera del *happy path*.

Está bien construir la app que siempre quisiste y luego intentar venderla. Pero para mí lo verdaderamente valioso de programar más rápido es otra cosa: **te devuelve tiempo para pensar en los costos, en los bordes y en la idea**.

No hablo de inventar algo único que jamás haya existido. Hablo de construir una app con vida, con sentido, que resuelva un problema real para alguien concreto.

---

## 2. Velocidad vs. dirección: dónde se va realmente el tiempo

Cuando el código se genera rápido, la tentación es producir *más features*. El resultado suele ser deuda técnica acelerada y cero retención. La alternativa es **reinvertir el tiempo ahorrado** en las partes que la IA no puede decidir por ti: entender al usuario, modelar costos y diseñar invariantes.

```mermaid
flowchart LR
    subgraph A["Camino rápido (App genérica)"]
        A1[Idea vaga] --> A2[Prompt masivo]
        A2 --> A3[MVP en 48h]
        A3 --> A4[Nadie la usa / se rompe en producción]
    end

    subgraph B["Camino con propósito (Software confiable)"]
        B1[Dolor real medible] --> B2[Modelo de costos y límites]
        B2 --> B3[Diseño de invariantes y UX]
        B3 --> B4[Agentes aceleran código]
        B4 --> B5[Tests + revisión manual]
        B5 --> B6[App útil, sostenible y con vida]
    end
```

### Comparativa directa

| Dimensión | App genérica en 48 h | App con propósito |
| :--- | :--- | :--- |
| **Foco del tiempo ahorrado** | Más pantallas y features superficiales | Entender el problema, costos y casos borde |
| **Arquitectura** | Todo en el request path; sin límites | Separación clara de lecturas, colas y caché |
| **Errores reales** | `500 Internal Server Error` o estado roto | Validación previa, rollback y mensajes claros |
| **Costo por usuario** | Desconocido hasta que llega la factura | Acotado con presupuesto de tokens y consultas |
| **Retención** | Curiosidad de 2 minutos | Resuelve un flujo real sin fricción |

---

## 3. El costo real que la IA no te calcula sola

Un MVP generado con IA suele verse bien con **1 usuario y 20 filas en la base de datos**. El problema aparece cuando llegan **500 usuarios concurrentes** o un archivo real de producción:

> **Ejemplo hipotético, no una medición.** 500 usuarios × 20 consultas diarias × 3.000 tokens por consulta suman 30 millones de tokens al día. Si la caché resuelve el 60 % sin llamar al modelo y el resto mantiene el mismo consumo medio, quedan 4.000 llamadas × 3.000 tokens = 12 millones al día. Para estimar el costo hay que separar los precios de entrada y salida y sumar el costo de la caché.

1. **Costo de inferencia descontrolado:** llamar al modelo más caro en cada acción sin caché ni límites por usuario.
2. **Consultas `N+1` o `JOIN` pesados por petición:** la app "funciona" en local y tarda 5 segundos en producción.
3. **Ausencia de idempotencia:** un doble clic o un reintento de red duplica cobros, registros o llamadas a APIs pagas.

### Diagrama de flujo: petición ingenua vs. petición acotada

```text
[Petición ingenua — cara y frágil]
Usuario ──► API ──► 4 JOINs en DB (3 s) ──► LLM sin caché ($$$) ──► Respuesta lenta / timeout

[Petición diseñada — barata y predecible]
Usuario ──► API ──► Rate limit + Idempotency-Key
                      │
                      ├──► Cache / Tabla agregada (10 ms) ──► Respuesta inmediata
                      │
                      └──► Solo si falta: Cola / LLM acotado con presupuesto ──► Persiste resultado
```

### Ejemplo en código (Python / FastAPI): acotar costo e idempotencia

```python
from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class CostBudget:
    max_output_tokens: int = 600
    daily_limit_usd: Decimal = Decimal("0.25")


def execute_ai_action(user_id: str, idempotency_key: str, payload: str, repo, llm):
    # 1. Reutiliza el resultado si ya se guardó
    if cached := repo.get_by_idempotency_key(user_id, idempotency_key):
        return cached

    # 2. Protege el margen del negocio antes de llamar a una API externa
    if repo.get_daily_spend(user_id) >= CostBudget.daily_limit_usd:
        raise BudgetExceededError("Límite diario alcanzado; reintenta mañana o amplía tu plan.")

    # 3. Invocación acotada y persistencia atómica del resultado + gasto
    result = llm.complete(payload, max_tokens=CostBudget.max_output_tokens)
    repo.save_result_and_spend_atomically(user_id, idempotency_key, result)
    return result
```

El límite de 600 tokens solo afecta a la salida. El ejemplo reutiliza resultados guardados, pero dos solicitudes simultáneas podrían llamar al modelo antes de guardar el primero. Consultar el gasto previo tampoco garantiza que la siguiente llamada no supere el presupuesto. Otro caso de idempotencia: [la carga contable de NEX.IA](../../notes/spanish/carga-contable.md).

> **Trade-off — ¿cuándo SÍ vale la pena una app en 48 h?** Cuando el objetivo es validar demanda con 5 usuarios reales o competir en un hackathon, sabiendo de antemano que ese código es descartable. El error no es prototipar rápido: es confundir un prototipo con un sistema listo para producción.

---

## 4. Flujo de interacción de usuarios: app genérica vs. app con vida

Un producto se siente "con vida" no por tener animaciones llamativas, sino por **cómo responde cuando algo sale mal o cuando el usuario duda**.

```mermaid
sequenceDiagram
    actor U as Usuario real
    participant UI as Interfaz
    participant API as Backend (FastAPI)
    participant DB as PostgreSQL

    U->>UI: Sube archivo con 2 filas con error
    UI->>API: POST /import?dry_run=true
    API-->>UI: 200 OK { errors: [{ row: 14, field: "RUC" }, { row: 89, field: "monto" }] }
    UI-->>U: Muestra errores exactos antes de tocar datos reales

    U->>UI: Corrige esas 2 filas y confirma
    UI->>API: POST /import (Idempotency-Key: abc-123)
    API->>DB: BEGIN -> INSERT ... ON CONFLICT DO NOTHING -> COMMIT
    DB-->>API: OK (transacción atómica)
    API-->>UI: 201 Created { imported: 412, skipped: 0 }
    UI-->>U: Confirmación clara + siguiente paso útil
```

### Qué percibe el usuario en cada caso

- **App genérica:** sube el archivo → spinner eterno → error genérico *"Something went wrong"* → la mitad de los datos quedó guardada → vuelve a intentar y todo se duplica → abandona la app para siempre.
- **App con propósito:** validación previa sin escribir nada → errores claros por fila → confirmación segura → reintento idempotente → confianza real.

---

## 5. Mi flujo de ingeniería con agentes de IA

Orquestar agentes de IA (Claude, Cursor) me permite ir mucho más rápido en código repetitivo, pero **la responsabilidad del diseño y la producción sigue siendo mía**:

```text
1. Problema real y usuario concreto
        │
        ▼
2. Invariantes del sistema (qué NUNCA puede romperse) + presupuesto de costos
        │
        ▼
3. Especificación corta y delegación acotada al agente de IA
        │
        ▼
4. Tests (happy path + casos borde / fallos) + revisión manual línea por línea
        │
        ▼
5. Producción + observabilidad + feedback real del usuario
```

La regla práctica que sigo es simple: **si no puedo explicar por qué existe un bloque de código ni qué pasa cuando falla a mitad de camino, no entra a `main`.**

---

## 6. Cinco preguntas antes de abrir el editor

Antes de pedirle al agente que genere un proyecto nuevo, me obligo a responder cinco preguntas:

1. **¿Para quién exactamente existe esto?** Si la respuesta es "para todo el mundo", probablemente no resuelve el dolor de nadie.
2. **¿Qué ocurre si falla a la mitad o el usuario hace doble clic?** Diseña la atomicidad y la idempotencia desde el día uno.
3. **¿Cuánto cuesta servir a 1.000 usuarios activos?** Calcula DB, almacenamiento y tokens antes de lanzar.
4. **¿Qué parte tiene que ocurrir en el request y cuál puede ir fuera?** Muchas veces la optimización más grande es no calcular en vivo.
5. **¿Por qué alguien volvería mañana?** Si la respuesta depende solo de la novedad de la IA, el producto no tiene propósito todavía.

---

## 7. Conclusión

La IA democratizó la velocidad de ejecución. Hoy casi cualquiera puede levantar un MVP en un fin de semana.

Justamente por eso, **la velocidad dejó de ser el diferenciador**. Lo que marca la diferencia ahora es el criterio: usar el tiempo que la IA nos regala para pensar mejor los costos, cuidar los detalles que generan confianza y construir software con propósito real para personas reales.

### Referencias

- [Building Effective Agents — Anthropic](https://www.anthropic.com/research/building-effective-agents)
- [Agents — Chip Huyen](https://huyenchip.com/2025/01/07/agents.html)
