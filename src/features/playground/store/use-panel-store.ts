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

/** The tabs in a column's settings. */
export type ColumnTab = "content" | "cell" | "pinning";

type OpenOptions = {
  /** Moves the keyboard focus to the opened settings too. */
  focus?: boolean;
  /** Goes to one setting inside, by its `data-setting`. */
  setting?: "filter";
};

type PanelState = {
  step: Step;
  /** Only matters on smaller screens; desktop always shows the controls. */
  isOpen: boolean;
  /** Sections the user opened or closed. The others keep their default. */
  sections: Partial<Record<SectionId, boolean>>;
  /** The column whose settings are open. */
  columnId: string | null;
  columnTab: ColumnTab;
  /** What to scroll to, until the panel showing it has done so. */
  scrollTo: ({ sectionId: SectionId; columnId: string | null } & OpenOptions) | null;
};

/** What is open in the controls. Kept outside the panels, which unmount when the step changes. */
export const usePanelStore = create<PanelState>(() => ({
  step: "data",
  isOpen: false,
  sections: {},
  columnId: null,
  columnTab: "content",
  scrollTo: null,
}));

export const openStep = (step: Step) => usePanelStore.setState({ step, isOpen: true });

export const closeControls = () => usePanelStore.setState({ isOpen: false });

export const toggleSection = (id: SectionId, open: boolean) =>
  usePanelStore.setState(({ sections }) => ({ sections: { ...sections, [id]: open } }));

export const openColumn = (columnId: string | null) =>
  usePanelStore.setState({ columnId, columnTab: "content" });

export const openColumnTab = (columnTab: ColumnTab) => usePanelStore.setState({ columnTab });

/**
 * Scrolls the opened section or column to the top of the panel, then on to the setting if there
 * is one. The focus goes to the first button: the title, or the setting itself.
 */
export function finishOpening(element: HTMLElement | null) {
  const { scrollTo } = usePanelStore.getState();
  // Already done. In development, React runs effects twice.
  if (!scrollTo) return;
  const { focus, setting } = scrollTo;
  const part = setting && element?.querySelector(`[data-setting=${setting}]`);

  element?.scrollIntoView({ block: "start" });
  part?.scrollIntoView({ block: "nearest" });
  if (focus) (part || element)?.querySelector("button")?.focus({ preventScroll: true });
  usePanelStore.setState({ scrollTo: null });
}

/** Opens a section from anywhere in the builder, whatever is open now, and scrolls to it. */
export function openSettings(sectionId: Exclude<SectionId, "columns/list">, options?: OpenOptions) {
  reveal(sectionId, null, options);
}

/** The same for one column's settings. It keeps the open tab, unless a setting is in another. */
export function openColumnSettings(columnId: string, options?: OpenOptions) {
  reveal("columns/list", columnId, options);
}

function reveal(sectionId: SectionId, columnId: string | null, options?: OpenOptions) {
  usePanelStore.setState((state) => ({
    step: sectionId.split("/")[0] as Step,
    isOpen: true,
    sections: { ...state.sections, [sectionId]: true },
    columnId: columnId ?? state.columnId,
    // The filter is the only setting to go to, and it's in the first tab.
    ...((options?.setting || (columnId && columnId !== state.columnId)) && {
      columnTab: "content" as const,
    }),
    scrollTo: { sectionId, columnId, ...options },
  }));
}
