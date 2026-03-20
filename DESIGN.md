# Design System Strategy: Martian Industrialism



## 1. Overview & Creative North Star

The Creative North Star for this design system is **"The Frontier Artifact."**



This system rejects the sterile, ephemeral nature of modern web design in favor of something tactile, heavy, and enduring. It is a digital interface built for survival in a high-radiation, high-dust environment. We move beyond the "template" look by utilizing intentional asymmetry, heavy tonal layering, and an atmosphere that feels carved out of industrial machinery.



To achieve this, layouts should feel like mechanical schematics rather than marketing pages. Overlapping containers, "leaking" glows, and high-contrast monospaced scales create a signature visual rhythm that feels custom-engineered for a Martian habitat.



---



## 2. Colors

Our palette is rooted in the "weathered rust" of the Martian surface and the "industrial gray" of pressurized bunkers.



### Core Palette

- **Background (`#131313`):** The absolute depth of a powered-down habitat.

- **Surface & Variants:** Use `surface_container` tiers to build mechanical depth.

- **Primary / Glow (`#FFB77D` & `#FF8C00`):** The lifeblood of the UI. This represents active plasma or heated filaments.



### The "No-Line" Rule

Sectioning must never be achieved with a 1px solid line. To define a new area, shift the background tone (e.g., placing a `surface_container_high` module over a `surface_dim` background). Separation is a matter of physical depth, not a pen stroke.



### Surface Hierarchy & Nesting

Think of the UI as a series of nested metal trays.

- **Foundation:** `surface`

- **Sub-panels:** `surface_container_low`

- **Active Terminal Modules:** `surface_container_highest`

By nesting higher tiers within lower ones, you create a "recessed" or "extruded" effect that mimics real hardware.



### The "Glass & Gradient" Rule

CTAs and high-priority indicators should utilize a subtle vertical gradient from `primary` to `primary_container`. For floating HUD elements, apply `backdrop-blur` (12px–20px) to semi-transparent surface colors to simulate thick, lead-shielded glass.



---



## 3. Typography

We use **Space Grotesk** as our primary typeface, chosen for its industrial, monospaced-adjacent character that retains high legibility under digital "scanline" interference.



- **Display & Headline:** Bold, uppercase-heavy, and spaced with `0.05em` tracking. These function as structural labels on a machine.

- **Title & Body:** Clean, functional, and rhythmic.

- **Label:** Small-scale, often paired with `primary` glow colors to act as "lit" indicators.



The hierarchy is intentionally stark. A `display-lg` heading should feel like an embossed serial number, while `body-sm` functions like the fine print on a technical manual.



---



## 4. Elevation & Depth

In this system, elevation is conveyed through **Tonal Layering** and light emission.



### The Layering Principle

Do not use shadows to lift a card. Instead, place a `surface_container_highest` card on a `surface` background. The shift in value creates a natural "lift."



### Ambient Shadows & Glows

When a floating effect is required (e.g., a critical warning), use a glow rather than a shadow. Use `primary` at 10% opacity with a blur radius of `24px` to simulate light reflecting off the surrounding metal hull.



### The "Ghost Border" Fallback

If an edge must be defined for accessibility, use the `outline_variant` token at **15% opacity**. This creates a "hairline" suggestion of an edge that feels like a seam in a metal plate rather than a digital box.



---



## 5. Components



### Buttons (Tactile Modules)

- **Primary:** High-glow (`primary_container`), `xl` roundedness (0.75rem), with a subtle `1px` inner bevel (top-light). On hover, increase the outer glow.

- **Secondary:** `surface_container_highest` background with a `primary` text label.

- **Tertiary:** Transparent background, `label-md` text, with a "Ghost Border" that only appears on hover.



### Input Fields (Terminal Prompts)

Fields are recessed. Use `surface_container_lowest` for the field background. The cursor should be a solid `primary` block that pulses. Labels should always be in `label-sm` and positioned above the field, never inside.



### Cards & Lists (Data Modules)

**Strict Rule:** No divider lines. Separate list items using `spacing-2` gaps and alternating `surface_container_low` and `surface_container_medium` backgrounds. This creates a "slotted" appearance common in heavy machinery.



### Physical Indicators (LEDs)

A bespoke component for this system. Use a small `8px` circle with `surface_variant`. When "On," swap to `primary` with a `4px` outer glow.



---



## 6. Do’s and Don’ts



### Do:

- **Embrace Asymmetry:** Align terminal readouts to the left, but place status indicators in unexpected, high-contrast positions.

- **Use Textures:** Apply a subtle scanline overlay (0.05 opacity) over the entire viewport to ground the UI in the CRT aesthetic.

- **Intentional Spacing:** Use the scale (`spacing-16` and `spacing-20`) to create "dead zones" that make the interface feel cavernous and industrial.



### Don't:

- **Don't use "Clean" Borders:** Never use 100% opaque borders. It breaks the illusion of a physical, weathered machine.

- **Don't use Standard Shadows:** Avoid neutral gray drop shadows. They look like "web design." If you need depth, use tonal shifts or colored glows.

- **Don't Overcrowd:** A Martian terminal is built for utility. If an element doesn't serve a functional purpose, remove it. Use whitespace as a structural tool.
