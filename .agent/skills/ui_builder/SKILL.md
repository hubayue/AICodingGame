---
name: ui_builder
description: Builds game UI panels, dialogs, and HUD elements using a structured component system for Phaser 3. Includes design guidelines and image generation for placeholders.
---

# UI Builder Skill

This skill enables you to build high-quality, maintainable game UI for the Phaser 3 engine. It enforces a **component-based architecture** to reduce bugs and ensure visual consistency.

## Core Philosophy

1.  **Component-Based**: All UI is built from reusable `UIComponent` subclasses.
2.  **Data-Driven**: UI appearance is controlled by a central `UITheme` config.
3.  **Predictable Layout**: Use explicit positioning and anchoring.
4.  **Visual First**: Generate placeholder images when needed to validate layout *before* final art.

---

## Architecture Overview

All UI code lives in `src/ui/`. The structure is:

```
src/ui/
├── core/                     # Base classes and utilities
│   ├── UIComponent.js        # Abstract base class for all UI
│   ├── UITheme.js            # Centralized style definitions
│   └── UIFactory.js          # Factory for creating common elements
├── components/               # Reusable building blocks
│   ├── Button.js
│   ├── Panel.js
│   ├── ProgressBar.js
│   ├── Label.js
│   └── ...
├── panels/                   # Full-screen or modal UI screens
│   ├── LevelUpPanel.js
│   ├── GameOverPanel.js
│   ├── SettingsPanel.js
│   └── ...
└── hud/                      # In-game HUD elements
    ├── HealthBar.js
    ├── KillCounter.js
    └── ...
```

---

## Workflow: Building New UI

### Step 1: Define Requirements
Before writing any code, clarify:
- **Type**: Is it a HUD element (always visible) or a Panel (modal/overlay)?
- **Data**: What data does it display? (e.g., `health`, `skillOptions[]`)
- **Interaction**: What can the user click/tap?

### Step 2: Design Layout (Visual First)
1.  Sketch or describe the layout.
2.  If images are needed (buttons, icons), use the `generate_image` tool to create **placeholder assets**. Save them to `assets/images/ui/`.
3.  Define dimensions and positions relative to `GameConfig.CANVAS_WIDTH/HEIGHT`.

### Step 3: Implement using Components
1.  Create a new class extending `UIComponent` (for simple elements) or `Panel` (for complex overlays).
2.  Use `UIFactory` to create standard elements (buttons, labels).
3.  Apply styles from `UITheme`.

### Step 4: Integrate
1.  Instantiate the UI in the appropriate Scene (`create()` method).
2.  Call `show()` / `hide()` as needed.
3.  Wire up callbacks for user interaction.

---

## Key Classes (See `resources/` for templates)

### `UIComponent` (Base Class)
All UI elements inherit from this. Provides:
- `constructor(scene, x, y, config)`
- `show()` / `hide()` with optional animation
- `destroy()` for cleanup
- `setPosition(x, y)` / `setDepth(depth)`
- `container` property (Phaser.GameObjects.Container)

### `UITheme` (Style Definitions)
A single source of truth for colors, fonts, and spacing. Example:
```javascript
export const UITheme = {
  COLORS: {
    PRIMARY: '#FFD700',      // Gold
    SECONDARY: '#4A90D9',    // Blue
    BACKGROUND: '#1A1A2E',   // Dark Purple
    TEXT_LIGHT: '#FFFFFF',
    TEXT_DARK: '#333333',
    DANGER: '#E74C3C',
    SUCCESS: '#2ECC71',
  },
  FONTS: {
    TITLE: { fontFamily: '"Microsoft YaHei", sans-serif', fontSize: '36px' },
    BODY: { fontFamily: 'Arial', fontSize: '20px' },
    BUTTON: { fontFamily: 'Arial', fontSize: '24px', fontStyle: 'bold' },
  },
  SPACING: {
    PADDING: 16,
    MARGIN: 24,
    BUTTON_GAP: 20,
  },
  DEPTH: {
    HUD: 1000,
    PANEL_OVERLAY: 2000,
    PANEL_CONTENT: 2001,
    TOOLTIP: 3000,
  }
};
```

### `UIFactory` (Element Creator)
Simplifies creation of common elements:
- `UIFactory.createLabel(scene, x, y, text, style)`
- `UIFactory.createButton(scene, x, y, config)` (config: `{ text, onClick, width, height }`)
- `UIFactory.createPanel(scene, x, y, width, height)`

---

## Design Guidelines

### Colors
- Use `UITheme.COLORS` for all color values.
- **Do not hardcode hex colors** in component code.
- For accessibility, ensure text has sufficient contrast (light text on dark bg).

### Typography
- **Title**: Large, bold, often gold/yellow for emphasis.
- **Body**: Standard readable size (18-20px).
- **Button**: Slightly larger than body, bold.

### Layout
- Position relative to `GameConfig.CANVAS_WIDTH` and `CANVAS_HEIGHT`.
- Use `setOrigin(0.5)` for center-aligned elements.
- Group related elements in Phaser `Containers`.

### Animation
- Use `scene.tweens` for show/hide animations.
- Standard durations:
  - `FADE_DURATION: 200` (ms)
  - `SLIDE_DURATION: 300` (ms)
- Easing: `Sine.easeOut` for natural feel.

### Depth Layering
| Layer | Depth Range | Usage |
|-------|-------------|-------|
| Background | 0-99 | Game world |
| Entities | 100-999 | Players, enemies |
| HUD | 1000-1999 | Health, score |
| Panels | 2000-2999 | Modals, dialogs |
| Tooltips | 3000+ | Hover info |

---

## Image Assets

### When to Generate
Use the `generate_image` tool when:
1.  A new button style is needed.
2.  An icon or decorative element is required.
3.  The design is being prototyped and final art isn't ready.

### Naming Convention
`ui_[type]_[name].png`
- Examples: `ui_button_confirm.png`, `ui_icon_sword.png`, `ui_panel_background.png`

### Directory
Save all UI images to: `assets/images/ui/`

---

## Resources

Refer to the following templates in the `resources/` subdirectory:
- `UIComponent_template.js` - Base class implementation.
- `Panel_template.js` - Modal panel example.
- `Button_template.js` - Interactive button example.
- `UITheme_template.js` - Theme configuration.
- `UIFactory_template.js` - Factory utility.

---

## Checklist for New UI

- [ ] Requirements defined (Type, Data, Interaction)?
- [ ] Layout sketched or placeholder images generated?
- [ ] Uses `UIComponent` or `Panel` base class?
- [ ] All styles come from `UITheme`?
- [ ] Depth set correctly?
- [ ] `destroy()` cleans up all created objects?
- [ ] Tested `show()` and `hide()` animations?
