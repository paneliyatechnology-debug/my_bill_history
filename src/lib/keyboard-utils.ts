function isElementEditable(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  if (el.isContentEditable) return true;
  return Boolean(el.closest("[contenteditable='true'], [role='dialog'], [aria-modal='true']"));
}

/**
 * Returns true when the keyboard event originated inside an editable field
 * (input, textarea, select, contenteditable, or modal dialog), so typing capital
 * letters with Shift+<key> is never hijacked by page-level shortcuts.
 */
export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (target instanceof Element && isElementEditable(target)) {
    return true;
  }
  if (typeof document !== "undefined" && isElementEditable(document.activeElement)) {
    return true;
  }
  return false;
}
