# Design System Document: The Plasma Terminal

## 1. Overview & Creative North Star

### Creative North Star: "The Supercritical Reactor"
This design system moves away from the "faded rust" of wasteland scavenging and towards the high-intensity, pressurized environment of active terraforming. We are designing for the operator in the control room, not the survivor in the ruins. The aesthetic is defined by **High-Intensity Retro-Futurism**: a marriage of heavy, tactile industrial hardware and "poppy," hyper-vibrant plasma displays.

To break the "standard template" look, we leverage **intentional asymmetry** and **tonal depth**. The UI should feel like a physical aperture into a machine. We utilize overlapping container elements and a "display-within-a-display" architecture to create a sense of mechanical complexity. Typography is used at an editorial scale—large, high-contrast labels that command attention—set against deep, rich voids of color.

---

## 2. Colors: High-Intensity Plasma

The palette is anchored by the contrast between a "Void" background and "Glowing Gas" interactive elements.

*   **The "No-Line" Rule:** Sectioning must never be achieved with 1px solid borders. We define boundaries through background shifts. Use `surface-container-low` (#1a120e) against the `surface` (#140d09) to create logical groupings. If a hard stop is needed, use a 4px vertical block of `primary` (#ff9062) to signify a section start rather than a framing line.
*   **Surface Hierarchy:** Layers are stacked to create an "Instrument Panel" feel. 
    *   **Base:** `surface` (#140d09).
    *   **In-set Panels:** `surface-container-lowest` (#000000) to mimic recessed CRT screens.
    *   **Raised Controls:** `surface-container-highest` (#2e231f).
*   **The "Glass & Gradient" Rule:** Use `backdrop-blur` (8px–12px) on elements using `surface-variant` with 60% opacity. This creates a "heavy glass" effect.
*   **Signature Textures:** For primary actions, use a linear gradient from `primary` (#ff9062) to `primary-container` (#ff793e). This adds a "vibrating" energy to the UI that flat colors lack.

---

## 3. Typography: Monospaced Authority

We utilize **Space Grotesk** for its technical, slightly wide stance that mimics mid-century computer readouts while maintaining modern legibility.

*   **Display (lg/md):** Reserved for critical terraforming metrics (Oxygen %, Temperature). These should feel like "too large for the screen" readouts, often cropped or placed asymmetrically to create tension.
*   **Headline & Title:** Used for navigation and module headers. These function as the "Control Labels" etched into the metal.
*   **Body & Labels:** All technical data must be presented in `body-md` or `label-md`. The monospaced nature ensures that columns of numbers (Resource Credits, Heat Levels) align perfectly, reinforcing the "Terminal" identity.

---

## 4. Elevation & Depth: Tonal Layering

Shadows are not grey; they are the absence of light in a pressurized chamber.

*   **The Layering Principle:** Avoid elevation shadows where possible. Instead, place a `surface-container-high` (#271d19) card on a `surface-dim` (#140d09) background. The 13% lightness shift provides all the separation needed.
*   **Ambient Shadows:** For floating modals, use a highly diffused shadow: `box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8)`. The shadow should feel like it is absorbing the surrounding "glow" of the orange UI.
*   **The "Ghost Border":** If a container requires a perimeter, use `outline-variant` (#504641) at **15% opacity**. This suggests a physical edge without adding visual clutter.
*   **Glow States:** Interactive elements (buttons, active toggles) should utilize a `drop-shadow` that matches the `primary` or `secondary` token (e.g., `drop-shadow(0 0 8px #ff9062)`), simulating the light bleed of a high-intensity plasma tube.

---

## 5. Components

### Buttons
*   **Primary:** Background: `primary-fixed` (#ff793e), Text: `on-primary-fixed` (#000000). Sharp corners (`sm` radius: 0.125rem). 
*   **Secondary:** Background: `surface-bright`, Border: 2px `secondary` (#ffd709).
*   **States:** On hover, primary buttons should "flicker" (opacity shift from 100% to 90%) to mimic hardware instability.

### Resource Chips
*   Compact, pill-shaped (`full` roundedness). Use `tertiary-container` (#f5282b) for high-alert resources and `secondary-container` (#705d00) for standard materials. No borders; use the color shift to define the pill.

### Input Fields
*   Recessed look. Background: `surface-container-lowest` (#000000). The cursor should be a solid block of `primary` color. Labels are always `label-sm` and positioned *above* the input, never inside as placeholder text.

### Progress Gauges (The "Plasma Tracker")
*   Rather than a standard bar, use a series of 2px wide vertical lines. Filled states use `primary` (#ff9062), empty states use `surface-variant` (#2e231f). This reinforces the "instrumental" retro-grid.

---

## 6. Do's and Don'ts

### Do:
*   **DO** use the `16` (3.5rem) and `20` (4.5rem) spacing tokens to create "Dead Zones" in the layout. This mimics the heavy bezel of an industrial monitor.
*   **DO** use `secondary` (#ffd709) exclusively for "Success" or "Ready" states, contrasting against the aggressive orange.
*   **DO** layer text over subtle "weathered" background textures (noise/grain) to give the deep brown background a physical, metallic presence.

### Don't:
*   **DON'T** use the `DEFAULT` or `lg` roundedness for primary containers. Keep the UI "Brutal" with `none` or `sm` (0.125rem) radii to maintain the retro-hardware feel.
*   **DON'T** use pure white (#ffffff). The brightest "white" should be `on-surface` (#feede7), which carries a warm, amber tint consistent with the plasma glow.
*   **DON'T** use horizontal dividers. Use a `1.5` (0.3rem) vertical gap or a tonal shift to separate list items. Lines are for grids; space is for hierarchy.
