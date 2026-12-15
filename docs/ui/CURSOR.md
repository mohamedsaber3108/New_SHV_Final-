# SHV cursor

Files: `frontend/src/components/CustomCursor.tsx` (rendering), `frontend/src/lib/cursorState.ts` (which state applies), styles under "SHV cursor" in `frontend/src/index.css`. Tests: `CustomCursor.test.tsx`.

## Design

Two parts, both drawn in a fixed layer with `pointer-events: none`, so they can never block a click:

- **Dot**: 6 px, brand orange, placed exactly on the pointer. This is the precise point.
- **Diamond**: an 18 px rotated square, the shape of the SHV mark. It eases toward the dot (22% of the gap per frame), which gives a light, calm follow without a trail.

The rendering loop runs only while the diamond is still catching up, then stops. No work happens while the mouse is still.

## States

| State | When the pointer is over | Look |
|---|---|---|
| default | Anything else | Small outline diamond |
| link | `a[href]`, `[role=link]` | 30 px, soft orange fill |
| button | `button`, `.btn-press` links, tabs, menu items, options, checkboxes, radios, `label[for]` | 34 px, light outline, dot hides (works on orange buttons) |
| card | `.card-lift` or `[data-cursor=card]` | 44 px faint outline. With `data-cursor-label="..."` a small pill with that text replaces it. |
| drag | `[data-cursor=drag]`, `[draggable=true]` | Pill with `↔` or the `data-cursor-label` text |
| text | Text inputs, textareas, `contenteditable` | Custom cursor hides; the native text caret shows |
| disabled | `:disabled`, `[aria-disabled=true]` | Dashed grey diamond |
| busy | Anything inside `[aria-busy=true]` | Diamond turns (for example the submit button while sending) |
| pressed | Mouse button held | Diamond shrinks to 14 px |

Order of checks: busy, text, disabled, drag, button, then card or link. A link inside a card is a link. A card that is itself a link, or sits inside one, is a card.

`select` elements keep the native arrow cursor.

## Where it is off

- Phones, tablets and any device without `(hover: hover) and (pointer: fine)`. The component renders nothing and the native cursor stays.
- Pen and touch input on a hybrid laptop: only `pointerType === "mouse"` moves it.
- Windows high contrast (`forced-colors: active`): hidden, native cursor restored.
- Reduced motion: the diamond sits on the dot with no easing; the busy turn stops.

Text selection, right click, keyboard focus and screen readers are not affected. The layer is `aria-hidden`.

## Adding a state to an element

```
<a href="/portfolio/acme" className="card-lift ..." data-cursor-label="Open">...</a>
<div data-cursor="drag" data-cursor-label="Drag">...</div>
```

Add any new state to `cursorStateFor` and to the test.
