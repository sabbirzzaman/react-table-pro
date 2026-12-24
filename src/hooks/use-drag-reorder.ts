import { type PointerEvent, useRef, useState } from "react";

/** Distance (px) from the scroll area's edges where dragging starts to scroll it. */
const SCROLL_EDGE = 40;
const SCROLL_STEP = 6;

type Drag = {
  from: number;
  to: number;
  /** How far the dragged row follows the pointer. */
  offset: number;
  /** Room the dragged row takes up in the list. */
  step: number;
};

/**
 * Drag to reorder for a short vertical list. Works with mouse, touch and pen.
 *
 * The order only changes on release (`onDrop`). Until then, shift each row by `getShift(index)`:
 * the dragged row follows the pointer and the others open a slot for it. Escape cancels.
 * The handle needs `touch-action: none`.
 */
export function useDragReorder<T extends HTMLElement>(onDrop: (id: string, to: number) => void) {
  const listRef = useRef<T>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  const startDrag = (event: PointerEvent<HTMLElement>, id: string, from: number) => {
    const list = listRef.current;
    if (!list || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();

    const handle: HTMLElement = event.currentTarget;
    const { pointerId } = event;
    handle.setPointerCapture(pointerId);

    // Everything is measured from the top of the list, so scrolling doesn't matter.
    const listTop = () => list.getBoundingClientRect().top;
    const top = listTop();
    const rows = Array.from(list.children, (row) => {
      const rect = row.getBoundingClientRect();
      return { top: rect.top - top, bottom: rect.bottom - top };
    });
    const others = rows.filter((_, index) => index !== from);
    const startY = event.clientY - top;
    // From row to row, so any gap or overlap between them is included.
    const step =
      from < rows.length - 1
        ? rows[from + 1].top - rows[from].top
        : rows[from].bottom - (rows[from - 1]?.bottom ?? rows[from].top);
    const minOffset = rows[0].top - rows[from].top;
    const maxOffset = rows[rows.length - 1].bottom - rows[from].bottom;

    const scroller = getScrollParent(list);
    let pointerY = event.clientY;
    let to = from;
    let frame = 0;

    const update = () => {
      const y = pointerY - listTop();
      to = others.filter((row) => (row.top + row.bottom) / 2 < y).length;
      setDrag({ from, to, step, offset: Math.min(maxOffset, Math.max(minOffset, y - startY)) });
    };

    const scrollAtEdges = () => {
      if (!list.isConnected) return stop();
      const area = scroller.getBoundingClientRect();
      const before = scroller.scrollTop;
      // Only while part of the list is still hidden on that side.
      const visibleTop = area.top + parseFloat(getComputedStyle(scroller).scrollPaddingTop || "0");
      if (pointerY < visibleTop + SCROLL_EDGE && listTop() < visibleTop) {
        scroller.scrollTop -= SCROLL_STEP;
      } else if (
        pointerY > area.bottom - SCROLL_EDGE &&
        list.getBoundingClientRect().bottom > area.bottom
      ) {
        scroller.scrollTop += SCROLL_STEP;
      }
      if (scroller.scrollTop !== before) update();
      frame = requestAnimationFrame(scrollAtEdges);
    };

    const events = new AbortController();
    const { signal } = events;
    const stop = () => {
      events.abort();
      cancelAnimationFrame(frame);
      setDrag(null);
    };

    handle.addEventListener(
      "pointermove",
      (move) => {
        if (move.pointerId !== pointerId) return;
        pointerY = move.clientY;
        update();
      },
      { signal },
    );
    handle.addEventListener(
      "pointerup",
      (up) => {
        if (up.pointerId !== pointerId) return;
        stop();
        if (to !== from) onDrop(id, to);
      },
      { signal },
    );
    // Also fires when the browser takes the pointer away.
    handle.addEventListener("lostpointercapture", stop, { signal });
    window.addEventListener("keydown", (key) => key.key === "Escape" && stop(), { signal });

    setDrag({ from, to, step, offset: 0 });
    frame = requestAnimationFrame(scrollAtEdges);
  };

  const getShift = (index: number) => {
    if (!drag) return 0;
    const { from, to, offset, step } = drag;
    if (index === from) return offset;
    if (index > from && index <= to) return -step;
    if (index < from && index >= to) return step;
    return 0;
  };

  return { listRef, draggedIndex: drag?.from ?? null, getShift, startDrag };
}

function getScrollParent(element: HTMLElement): HTMLElement {
  let parent = element.parentElement;
  while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY)) {
    parent = parent.parentElement;
  }
  return parent ?? document.documentElement;
}
