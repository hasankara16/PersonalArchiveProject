# Design System: Literary Noir Guidelines

 

## 1. Overview & Creative North Star

**The Creative North Star: The Private Library**

 

This design system is not a "platform"; it is an intentional, digital sanctuary. It rejects the frantic, high-contrast, and utilitarian nature of modern web design in favor of a "Literary Noir" aesthetic. It evokes the feeling of a rain-streaked window overlooking a quiet study, filled with the scent of old paper and leather-bound volumes.

 

To move beyond the "template" look, we utilize **Intentional Asymmetry** and **Tonal Depth**. Layouts should feel curated rather than gridded. We favor wide margins, overlapping elements (e.g., a serif headline bleeding slightly over a parchment-toned container), and a hierarchy driven by light and shadow rather than lines and boxes. This is a quiet space for the intellectual life.

 

---

 

## 2. Colors: The Atmosphere of Midnight

Our palette intentionally avoids "Generic White" (#FFFFFF) and "True Black" (#000000). Every hue is filtered through a lens of midnight blues and sepia warmth.

 

### Core Palette (Material Design Mapping)

- **Surface (`#111317`):** Our foundation. A deep, ink-stained charcoal that feels infinite.

- **Primary (`#d1c5ae`):** The "Warm Parchment." Used for high-emphasis highlights and key CTAs.

- **Secondary (`#bcc7de`):** The "Midnight Mist." A muted, desaturated blue for supporting elements.

- **Tertiary (`#dcc497`):** The "Sepia Glow." Used sparingly for interactive accents and status.

 

### The "No-Line" Rule

**Explicit Instruction:** Traditional 1px solid borders for sectioning are strictly prohibited. The system defines boundaries through background shifts and tonal transitions. Use `surface-container-low` against `surface` to define regions. The eye should perceive a change in depth, not a technical divider.

 

### Surface Hierarchy & Nesting

Treat the UI as physical layers of heavy vellum and dark glass.

*   **Lowest Layer:** `surface_container_lowest` (#0c0e12) – For deep background recesses.

*   **Base Layer:** `surface` (#111317) – The default canvas.

*   **Raised Layer:** `surface_container_high` (#282a2e) – For cards and interactive modules.

*   **Signature Textures:** Incorporate a subtle, 2% opacity "paper grain" or "leather texture" overlay on top-level surfaces to provide visual soul.

 

### The "Glass & Gradient" Rule

Floating elements (modals, menus) should utilize **Glassmorphism**. Use `secondary_container` with a `backdrop-blur` of 12px and 60% opacity. For CTAs, use a subtle radial gradient from `primary` (#d1c5ae) to `on_primary_container` (#8a806c) to create a soft, tactile glow.

 

---

 

## 3. Typography: The Editorial Voice

Typography is the protagonist of this system. We pair the intellectual weight of a high-contrast serif with the modern clarity of a characterful sans-serif.

 

*   **Display & Headlines (Newsreader):** These are oversized and high-contrast. Use `display-lg` (3.5rem) with tight letter-spacing to create an "Editorial Cover" feel. The serif communicates history and authority.

*   **UI & Body (Work Sans):** While many systems use Inter, we use Work Sans for its slightly quirky, humanness. It is legible but lacks the sterile, corporate feeling of a standard neo-grotesque.

 

**Hierarchy as Identity:**

- **Titles (`title-lg`):** Always in Work Sans, Bold, tracking +2% for a premium, labeled feel.

- **Body (`body-lg`):** High line-height (1.6) to ensure the text "breathes" like a well-set novel.

 

---

 

## 4. Elevation & Depth: Tonal Layering

We do not use structural lines. We use physics.

 

*   **The Layering Principle:** Depth is achieved by "stacking" tones. Place a `surface_container_lowest` card inside a `surface_container_low` section to create a soft, natural "inset" feel.

*   **Ambient Shadows:** For floating elements, use "The Noir Shadow":

    - **Blur:** 32px to 64px.

    - **Opacity:** 6% - 10%.

    - **Color:** Use a tinted shadow (e.g., a deep indigo version of `on_surface`) instead of pure black. This mimics natural ambient light.

*   **The "Ghost Border" Fallback:** If a border is required for accessibility, use the `outline_variant` token at **15% opacity**. It should be felt, not seen.

 

---

 

## 5. Components: Tactile & Deliberate

 

### Buttons

*   **Primary:** Solid `primary` (#d1c5ae) with `on_primary` text. No sharp corners; use `md` (0.375rem) roundedness.

*   **Tactile State:** On hover, apply a soft inner-glow (box-shadow: inset 0 0 10px rgba(255,255,255,0.1)).

*   **Secondary:** Ghost-style buttons using only a `title-sm` font weight and a subtle `surface_bright` hover state.

 

### Input Fields

*   **Styling:** Forgo the "box." Use a `surface_container_highest` background with a slightly darker bottom-weighted gradient.

*   **Focus State:** The label should transition to `tertiary` (Sepia), and the container should gain a soft `surface_tint` glow.

 

### Cards & Lists

*   **Rule:** No dividers. Separate list items using `spacing-4` (vertical white space) or by alternating subtle shifts between `surface_container_low` and `surface_container`.

*   **Cards:** Use `lg` (0.5rem) corner radius. The content should have generous padding (at least 24px) to emphasize the "Quiet" personality.

 

### Signature Component: The "Annotator" (Custom)

A specific component for this system: a floating side-margin note using `label-sm` in `secondary` color, mimicking handwritten marginalia in a book. It should be offset from the main grid.

 

---

 

## 6. Do’s and Don’ts

 

### Do:

*   **Do** embrace asymmetry. Let a headline hang off the left side of a container.

*   **Do** use "Breathing Room." If you think there’s enough padding, add 8px more.

*   **Do** use warm glows for highlights. Interaction should feel like a lamp turning on in a dark room.

 

### Don’t:

*   **Don’t** use 100% opaque borders. They break the immersion of the "Noir" environment.

*   **Don’t** use Roboto, Inter, or any "System" fonts. They are too industrial for this sanctuary.

*   **Don’t** use "Alert Red" for errors if possible. Use the `error_container` (#93000a) which is a bruised, cinematic red that fits the palette.

*   **Don’t** align everything to a rigid, center-heavy grid. Use the margins to create a sense of discovery.