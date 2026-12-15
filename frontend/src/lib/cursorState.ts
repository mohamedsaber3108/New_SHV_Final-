/** Picks the SHV cursor state from the element under the pointer. See docs/ui/CURSOR.md. */
export type CursorState = "default" | "link" | "button" | "card" | "drag" | "text" | "disabled" | "busy";

const TEXT = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,select,[contenteditable=''],[contenteditable=true]";
const DISABLED = ":disabled,[aria-disabled=true]";
const BUTTON = "button,.btn-press,[role=button],[role=tab],[role=menuitem],[role=option],summary,label[for],input[type=checkbox],input[type=radio],input[type=submit]";
const LINK = "a[href],[role=link]";
const CARD = "[data-cursor=card],.card-lift";
const DRAG = "[data-cursor=drag],[draggable=true]";

export const cursorStateFor = (el: Element | null): { state: CursorState; label: string } => {
  if (!el) return { state: "default", label: "" };
  if (el.closest("[aria-busy=true]")) return { state: "busy", label: "" };
  if (el.closest(TEXT)) return { state: "text", label: "" };
  if (el.closest(DISABLED)) return { state: "disabled", label: "" };
  const drag = el.closest(DRAG);
  if (drag) return { state: "drag", label: drag.getAttribute("data-cursor-label") ?? "↔" };
  if (el.closest(BUTTON)) return { state: "button", label: "" };
  const card = el.closest(CARD);
  const link = el.closest(LINK);
  // A link inside a card is a link. A card inside (or equal to) a link is a card.
  if (card && (!link || link.contains(card))) {
    return { state: "card", label: card.getAttribute("data-cursor-label") ?? "" };
  }
  if (link) return { state: "link", label: "" };
  return { state: "default", label: "" };
};
