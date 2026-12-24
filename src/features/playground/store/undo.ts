import { type StoreApi, create } from "zustand";
import { shallow } from "zustand/shallow";

/*
 * One-step undo for actions that throw work away:
 *   withUndo("Deleted Email", () => removeColumn(id))
 *
 * Undo puts back only the parts the action changed, so work done elsewhere since then is
 * kept. Editing one of those same parts afterwards ends the offer, for the same reason.
 */

type Part = {
  read: () => object;
  write: (saved: object) => void;
  subscribe: (listener: () => void) => () => void;
};

type UndoMessage = {
  /** New for every message, so a repeated text still counts as a new one. */
  id: number;
  text: string;
  /** Missing on the "Undone" confirmation. */
  undo?: () => void;
};

const parts: Part[] = [];

export const useUndoMessage = create<{ message: UndoMessage | null }>(() => ({ message: null }));

let lastId = 0;
let isRunning = false;
let stopWatching = () => {};

function show(text: string, undo?: () => void) {
  useUndoMessage.setState({ message: { id: ++lastId, text, undo } });
}

export function dismissUndo() {
  stopWatching();
  useUndoMessage.setState({ message: null });
}

/** Makes part of a store undoable. `pick` chooses the state to save and put back. */
export function registerUndo<TState>(
  store: Pick<StoreApi<TState>, "getState" | "subscribe"> & {
    setState: (saved: Partial<TState>) => unknown;
  },
  pick: (state: TState) => Partial<TState> & object,
) {
  parts.push({
    read: () => pick(store.getState()),
    write: (saved) => store.setState(saved as Partial<TState>),
    subscribe: (listener) => store.subscribe(listener),
  });
}

/** Runs `action`, then offers to undo it. Inside another `withUndo`, the outer one counts. */
export function withUndo(text: string, action: () => void) {
  if (isRunning) return action();

  const before = parts.map((part) => part.read());
  isRunning = true;
  try {
    action();
  } finally {
    isRunning = false;
  }

  const changed = parts
    .map((part, index) => ({ part, before: before[index], after: part.read() }))
    .filter((change) => !shallow(change.before, change.after));
  if (changed.length === 0) return;

  stopWatching();
  const unsubscribes = changed.map(({ part, after }) =>
    part.subscribe(() => {
      if (!shallow(part.read(), after)) dismissUndo();
    }),
  );
  stopWatching = () => unsubscribes.forEach((unsubscribe) => unsubscribe());

  show(text, () => {
    stopWatching();
    changed.forEach(({ part, before: saved }) => part.write(saved));
    show("Undone");
  });
}
