# Design System: Proposal Automation
**Project ID:** Local-Proposal-Automation

## 1. Visual Theme & Atmosphere
The interface exudes a **Premium, Modern, and Tech-Forward** atmosphere. It utilizes a **Dark Mode** aesthetic with a deep, rich background that features subtle, atmospheric radial gradients in indigo and purple to create depth without distraction. The "Glassmorphism" effect is a core stylistic element, adding a layer of sophistication through translucent backgrounds and background blurs. The overall feel is "Utilitarian yet Polished," suitable for a professional data-heavy application.

## 2. Color Palette & Roles
### Base Colors
- **Deep Void Background (#09090b):** The primary canvas color, creating a high-contrast foundation for content.
- **Crisp White Foreground (#fafafa):** Used for primary text, ensuring maximum readability against the dark background.
- **Zinc Surface (#18181b):** Used for cards, popovers, and elevated surfaces to distinguish them from the background.

### Primary Accents
- **Electric Indigo (#6366f1):** The primary action color, used for key interactive elements, focus rings, and subtle gradients.
- **Muted Zinc (#27272a):** Used for secondary backgrounds, borders, and input fields to maintain a low-profile UI structure.

### Functional Colors
- **Subtle Gray Text (#a1a1aa):** Used for muted text, captions, and secondary information (e.g., "(Asset)" labels).
- **Destructive Red (#ef4444):** Reserved for error states or destructive actions.

## 3. Typography Rules
- **Display Font (Outfit):** Used for Headings (h1-h6). Characterized by a modern, geometric feel with tight tracking (`tracking-tight`) to give a clean, contemporary look.
- **Body Font (Inter):** Used for all standard text (`font-sans`). Chosen for its high legibility and neutral character in UI contexts.
- **Monospace (Noto Sans):** Used for proposal content generation (implied from context) to ensuring crisp, professional document formatting.

## 4. Component Stylings
* **Cards:** "Glass-like" depth. They use the `bg-zinc-900/50` or `bg-card` (#18181b) with a subtle border (`border-zinc-800` or `border-zinc-200` in light mode if applicable, but code favors dark). They feature "Generously Rounded Corners" (`rounded-xl` / 0.75rem).
* **Buttons:** 
    * *Primary:* Solid Indigo background with white text, rounded corners.
    * *Outline:* Transparent background with a distinct border, used for secondary actions like "Sync".
* **Inputs/Forms:** Dark, muted backgrounds (`#27272a`) with subtle borders that blend into the UI until focused, where they likely glow with the Indigo ring color.
* **Badges:** Pill-shaped identifiers using the `secondary` variant (Zinc background) to tag items without dominating visual attention.
* **Tables:** Clean, bordered structures with distinct headers. Rows are clearly separated, and cells contain specific data types (text, badges, inputs).

## 5. Layout Principles
* **Spacing Strategy:** Generous "Breathing Room". The main layout uses `p-8` (2rem / 32px) padding and `space-y-8` gaps between major sections, creating a spacious, uncluttered view.
* **Structure:** A "Card-based" layout architecture where distinct functional areas (like the Inventory Table) are encapsulated within self-contained cards.
* **Alignment:** Flexbox is used heavily (`flex justify-between items-center`) to align headers with their associated actions (like the Sync button) in a balanced, horizontal plane.
