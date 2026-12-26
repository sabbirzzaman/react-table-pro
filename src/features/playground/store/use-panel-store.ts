import { create } from "zustand";

export type Step = "data" | "columns" | "style" | "footer";

/** Every group of settings, as "step/section". */
export type SectionId =
  | "data/load"
  | "data/keys"
  | "columns/list"
  | "columns/pinned"
  | "columns/search"
  | "style/theme"
  | "style/table"
  | "style/header"
  | "style/rows"
  | "footer/pagination"
  | "footer/total"
  | "footer/background";

type OpenOptions = {
  /** Moves the keyboard focus to the opened settings too. */
  focus?: boolean;
};

type PanelState = {
  step: Step;
  /** Only matters on smaller screens; desktop always shows the controls. */
  isOpen: boolean;
  /** Sections the user opened or closed. The others keep their default. */
  sections: Partial<Record<SectionId, boolean>>;
  /** The column whose settings are open. */
  columnId: string | null;
  /** What to scroll to, until the panel showing it has done so. */
  scrollTo: ({ sectionId: SectionId; columnId: string | null } & OpenOptions) | null;
};

/** What is open in the controls. Kept outside the panels, which unmount when the step changes. */
export const usePanelStore = create<PanelState>(() => ({
  step: "data",
  isOpen: false,
  sections: {},
  columnId: null,
  scrollTo: null,
}));

export const openStep = (step: Step) => usePanelStore.setState({ step, isOpen: true });

export const closeControls = () => usePanelStore.setState({ isOpen: false });

export const toggleSection = (id: SectionId, open: boolean) =>
  usePanelStore.setState(({ sections }) => ({ sections: { ...sections, [id]: open } }));

export const openColumn = (columnId: string | null) => usePanelStore.setState({ columnId });

/** Scrolls the opened section or column to the top of the panel. Its title is the first button. */
export function finishOpening(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "start" });
  if (usePanelStore.getState().scrollTo?.focus) {
    element?.querySelector("button")?.focus({ preventScroll: true });
  }
  usePanelStore.setState({ scrollTo: null });
}

/** Opens a section from anywhere in the builder, whatever is open now, and scrolls to it. */
export function openSettings(sectionId: Exclude<SectionId, "columns/list">, options?: OpenOptions) {
  reveal(sectionId, null, options);
}

/** The same for one column's settings. */
export function openColumnSettings(columnId: string, options?: OpenOptions) {
  reveal("columns/list", columnId, options);
}

function reveal(sectionId: SectionId, columnId: string | null, options?: OpenOptions) {
  usePanelStore.setState((state) => ({
    step: sectionId.split("/")[0] as Step,
    isOpen: true,
    sections: { ...state.sections, [sectionId]: true },
    columnId: columnId ?? state.columnId,
    scrollTo: { sectionId, columnId, ...options },
  }));
}
