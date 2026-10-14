# Design System: CFDI Sandbox

> Sistema de diseño "Tinta & Azafrán", creado con el apoyo de la skill **UI/UX Pro Max**.
> Optimizado para herramientas de desarrollo / ingeniería fiscal, evitando clichés visuales de interfaces generadas por IA.

---

## 1. Identidad y Nombre
- **Nombre de producto:** CFDI Sandbox (independiente de versiones futuras como 4.1 o 5.0)
- **Propósito:** Generador masivo de CFDI de prueba 100% local en navegador para QA y desarrollo de ERPs.
- **Símbolo / Favicon:** Monograma `<·>` en SVG (corchetes angulares + bloque sandbox) sobre fondo azafrán `#F0B429`. Sustituye al emoji de rayo `⚡`.

---

## 2. Paleta de Colores ("Tinta & Azafrán")

Alejada deliberadamente del azul slate / cian / violeta saturado típico de plantillas de IA:

| Rol | Valor Hex | Uso |
|---|---|---|
| **Fondo Principal** | `#111110` | Lienzo general con rejilla sutil de puntos (22px) |
| **Superficie** | `#181816` | Paneles y tarjetas (sólidos, sin glassmorphism excesivo) |
| **Superficie Elevada** | `#1F1E1B` | Encabezados de terminal, modales |
| **Campos de Entrada** | `#252420` | Inputs, selects, botones secundarios |
| **Consola Terminal** | `#0C0C0B` | Fondo de terminal y visor de código |
| **Bordes** | `#33312C` | Separadores de bajo contraste |
| **Bordes Fuertes** | `#4A4740` | Bordes activos, chips, scrollbars |
| **Texto Principal** | `#F2EEE6` | Blanco cálido / marfil de alta legibilidad |
| **Texto Secundario** | `#B4AEA2` | Etiquetas y metadatos |
| **Texto Sutil** | `#8E897E` | Fechas, marcas de tiempo |
| **Acento (Azafrán)** | `#F0B429` | Tinta de sello fiscal. Acciones primarias, deslizadores, focos |
| **Acento Hover** | `#F5C451` | Estado hover de botones primarios |
| **Texto sobre Acento**| `#1A1405` | Contraste óptimo (superior a 10:1) |
| **Éxito (OK)** | `#8DBF8B` | Insignias de log exitoso |
| **Aviso (Warning)** | `#E5735F` | Errores o excepciones |
| **Info** | `#9DB7C7` | Mensajes informativos de consola |

---

## 3. Tipografía
- **Interfaz y formularios:** `IBM Plex Sans` (400, 500, 600) — Tipografía industrial técnica y neutral.
- **Código, consola y números:** `JetBrains Mono` (400, 500, 600) — Máxima legibilidad monospaciada en identificadores fiscales y montos.

---

## 4. Iconografía
- **Librería:** `@phosphor-icons/web` (instalada vía npm, versionada de forma determinista).
- **Cero emojis:** Ningún emoji se utiliza como ícono en la interfaz.

---

## 5. Reglas de Accesibilidad y UX
- Áreas táctiles mínimas de **44x44px** en botones e íconos.
- Anillo de enfoque visible (`:focus-visible`) con doble anillo contrastado.
- Respeto a `prefers-reduced-motion: reduce` deshabilitando transiciones.
- Cierre de modal con tecla `Escape` y retorno del foco al elemento disparador.
- Atributos ARIA: `role="dialog"`, `aria-modal="true"`, `role="log"`, `aria-live="polite"`, `role="progressbar"`, `aria-valuenow`.
- Resaltado sintáctico de XML con ajuste de línea automático (`white-space: pre-wrap`) para evitar scroll horizontal.
