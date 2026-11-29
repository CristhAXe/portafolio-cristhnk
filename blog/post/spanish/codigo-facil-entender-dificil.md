# Escribir código ya no es lo difícil. Lo difícil es entender el problema

> *Versión extendida de mi publicación en LinkedIn: por qué la IA abarató escribir código pero no resolvió el verdadero cuello de botella del software — transformar lo que las personas piden en un sistema que realmente resuelve su dominio.*

## Contenido

1. [Lo que cambió con la IA (y lo que no cambió)](#1-lo-que-cambió-con-la-ia-y-lo-que-no-cambió)
2. [Anatomía de un "quiero un reporte"](#2-anatomía-de-un-quiero-un-reporte)
3. [Construir en un dominio que no conoces](#3-construir-en-un-dominio-que-no-conoces)
4. [De petición ambigua a contrato verificable en código](#4-de-petición-ambigua-a-contrato-verificable-en-código)
5. [Flujo de conversación: usuario, negocio y sistema](#5-flujo-de-conversación-usuario-negocio-y-sistema)
6. [Checklist antes de escribir una sola línea](#6-checklist-antes-de-escribir-una-sola-línea)
7. [Conclusión](#7-conclusión)

---

## 1. Lo que cambió con la IA (y lo que no cambió)

Siento que escribir código ya no es lo difícil. Antes sí lo era: memorizar sintaxis, pelear con boilerplate, configurar migraciones y levantar servicios tomaba horas o días. Hoy, con la IA, escribir código y ponerlo en marcha es cada vez más rápido.

Pero lo verdaderamente difícil —y creo que siempre lo fue— es **transformar lo que la gente pide en lo que el sistema realmente hace**.

Si los requisitos no están bien aclarados, puedes tener código impecable, tests en verde, arquitectura limpia y aun así **no resolver nada**.

```mermaid
flowchart LR
    subgraph X["Sin entender el dominio"]
        X1["'Quiero un reporte'"] --> X2[Código perfecto con IA]
        X2 --> X3[Entrega rápida]
        X3 --> X4[No sirve al negocio / retrabajo]
    end

    subgraph Y["Entendiendo primero el problema"]
        Y1["'Quiero un reporte'"] --> Y2[Qué datos, quién, cuándo y para qué]
        Y2 --> Y3[Casos borde y reglas del rubro]
        Y3 --> Y4[Contrato + tests de dominio]
        Y4 --> Y5[Código con IA]
        Y5 --> Y6[Resuelve un problema real]
    end
```

---

## 2. Anatomía de un "quiero un reporte"

Una petición real casi nunca llega como una especificación técnica. Llega como una frase corta: *"quiero un reporte de ventas"* o *"necesito ver los cierres del mes"*.

Para el usuario esa frase es obvia porque vive el dominio todos los días. Para el sistema, esa misma frase tiene al menos seis huecos críticos:

```text
Petición humana: "Quiero un reporte"
        │
        ├──► 1. ¿Qué datos exactamente? (¿bruto, neto, con IGV, notas de crédito?)
        ├──► 2. ¿De dónde salen? (¿una tabla, varias empresas, datos externos?)
        ├──► 3. ¿Quién lo usa y qué permisos tiene? (¿gerencia, contadora, auditor?)
        ├──► 4. ¿Para qué decisión sirve? (¿declarar impuestos, cobrar, monitorear?)
        ├──► 5. ¿Con qué frescura? (¿tiempo real o cierre nocturno?)
        └──► 6. ¿Qué pasa con los bordes? (¿moneda USD, documentos anulados, sin factura?)
```

Saltarse estas preguntas y empezar a programar es la forma más rápida de construir el sistema equivocado a máxima velocidad.

---

## 3. Construir en un dominio que no conoces

Lo más complicado es construir software para un rubro que no conoces: contabilidad, salud, logística, finanzas. Son mundos con vocabulario propio, excepciones legales y reglas que no aparecen en ningún tutorial de framework.

En NEX.IA (34 tablas, 134 índices y 1.143 tests) me tocó sentarme con la contadora y el jefe contable antes de tocar tablas o endpoints. Una nota de crédito sin factura de origen o una diferencia de cambio en dólares no es "un bug raro": es el día a día del negocio. Invertir **2 horas** aclarando esas reglas nos ahorró semanas de rehacer migraciones, consultas y tests, y permitió que los 5 libros PLE pasaran el validador de SUNAT al primer intento (lo cuento en detalle en [Cargar un año contable sin datos a medias](../../notes/spanish/carga-contable.md)).

> **Trade-off — ¿cuándo NO sobre-especificar?** Entender el problema no significa escribir un documento de 40 páginas antes de programar. Si llevas más de medio día discutiendo casos hipotéticos sin datos reales, estás en parálisis por análisis: pide 3 ejemplos reales (incluyendo uno feo), escribe un contrato pequeño y valida con un prototipo rápido.

---

## 4. De petición ambigua a contrato verificable en código

Una buena práctica antes de pedirle código a un agente de IA es **traducir la conversación con negocio a un contrato explícito** (tipos, invariantes y casos borde). Si el contrato es claro, el código casi se escribe solo.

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
        description="Define qué reglas de redondeo y documentos se incluyen."
    )

    @model_validator(mode="after")
    def validate_period(self) -> "ReportRequest":
        if self.period_end < self.period_start:
            raise ValueError("period_end no puede ser anterior a period_start")
        return self
```

Cuando el negocio revisa esos campos, surgen enseguida las preguntas reales (*"ah, para SUNAT los anulados sí van con monto cero"*). Ese hallazgo antes de programar ahorra semanas de retrabajo.

---

## 5. Flujo de conversación: usuario, negocio y sistema

```mermaid
sequenceDiagram
    actor N as Experto de negocio
    actor D as Software Engineer
    participant S as Sistema / Tests

    N->>D: "Quiero un reporte mensual"
    D->>N: ¿Para qué decisión sirve y qué pasa con anulados o USD?
    N-->>D: Reglas reales + ejemplos en Excel
    D->>S: Modela contrato + tests con casos borde reales
    S-->>D: Tests en rojo (especificación ejecutable)
    D->>S: Implementa query/endpoint (acelerado con IA)
    S-->>D: Tests en verde
    D->>N: Valida salida contra un caso real del negocio
```

---

## 6. Checklist antes de escribir una sola línea

1. **¿Puedo explicar el proceso del usuario sin usar jerga técnica?** Si no, aún no entiendo el problema.
2. **¿Tengo al menos 3 ejemplos reales (incluyendo uno "feo" o borde)?** Los ejemplos reales revelan más que 10 páginas de texto.
3. **¿Sé quién asume el costo si este dato sale mal?** Eso define el nivel de validación, auditoría e idempotencia.
4. **¿Qué decisión humana cambia gracias a esta pantalla o reporte?** Si no cambia ninguna decisión, probablemente sobra.

---

## 7. Conclusión

Al final, el propósito del software siempre fue el mismo: **resolver problemas reales**. Y para resolverlos, primero hay que entenderlos.

La IA hace que escribir código sea cada vez más rápido; nuestro valor como ingenieros está en cerrar la brecha entre lo que las personas necesitan y lo que el sistema garantiza. Eso es construir software con propósito.

### Referencias

- [Pydantic](https://docs.pydantic.dev/latest/)
- [Domain-Driven Design Reference — Eric Evans](https://www.domainlanguage.com/ddd/reference/)
