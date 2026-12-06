export type FullscreenViewMode = "split" | "input" | "output";

export interface FullscreenConfig {
  containerId: string;
  gridId: string;
  inputPaneId: string;
  outputPaneId: string;
  toggleButtonIds: string[];
  defaultGridClasses: string[];
  onResize?: () => void;
}

/**
 * Attaches viewport fullscreen ("Expand View") behavior to a converter workspace.
 * Supports Esc-to-exit, persistent exit header bar, and Split/Input/Output focus modes.
 */
export function initWorkspaceFullscreen(config: FullscreenConfig) {
  const container = document.getElementById(config.containerId);
  const grid = document.getElementById(config.gridId);
  const inputPane = document.getElementById(config.inputPaneId);
  const outputPane = document.getElementById(config.outputPaneId);
  const exitBar = document.getElementById("fullscreen-exit-bar");
  const exitBtn = document.getElementById("btn-exit-fullscreen");
  const viewBtns = document.querySelectorAll<HTMLButtonElement>(".fs-view-btn");
  const toggleButtons = config.toggleButtonIds
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);

  if (!container || !grid || !inputPane || !outputPane) return;

  let isFullscreen = false;
  let currentView: FullscreenViewMode = "split";

  const updateToggleButtons = (expanded: boolean) => {
    toggleButtons.forEach((btn) => {
      btn.setAttribute("aria-expanded", String(expanded));
      btn.title = expanded ? "Exit Full Screen (Esc)" : "Expand to Full Screen (Esc to exit)";

      const enterIcon = btn.querySelector('[data-expand-icon="enter"]');
      const exitIcon = btn.querySelector('[data-expand-icon="exit"]');
      const label = btn.querySelector("[data-expand-label]");

      enterIcon?.classList.toggle("hidden", expanded);
      exitIcon?.classList.toggle("hidden", !expanded);
      if (label) {
        label.textContent = expanded ? "Exit Fullscreen" : "Expand View";
      }
    });
  };

  const applyViewMode = (mode: FullscreenViewMode) => {
    currentView = mode;

    viewBtns.forEach((btn) => {
      const isActive = btn.getAttribute("data-fs-view") === mode;
      btn.classList.toggle("bg-[var(--color-canvas-elevated)]", isActive);
      btn.classList.toggle("text-[var(--color-ink)]", isActive);
      btn.classList.toggle("font-semibold", isActive);
      btn.classList.toggle("shadow-xs", isActive);
      btn.classList.toggle("text-[var(--color-mute)]", !isActive);
      btn.classList.toggle("font-medium", !isActive);
    });

    if (!isFullscreen || mode === "split") {
      grid.classList.remove("lg:grid-cols-1");
      grid.classList.add("lg:grid-cols-2");
      inputPane.classList.remove("lg:hidden");
      outputPane.classList.remove("lg:hidden");
    } else if (mode === "input") {
      grid.classList.remove("lg:grid-cols-2");
      grid.classList.add("lg:grid-cols-1");
      inputPane.classList.remove("lg:hidden");
      outputPane.classList.add("lg:hidden");
    } else if (mode === "output") {
      grid.classList.remove("lg:grid-cols-2");
      grid.classList.add("lg:grid-cols-1");
      inputPane.classList.add("lg:hidden");
      outputPane.classList.remove("lg:hidden");
    }

    requestAnimationFrame(() => config.onResize?.());
  };

  const setFullscreen = (active: boolean, initialView: FullscreenViewMode = "split") => {
    if (isFullscreen === active) return;
    isFullscreen = active;

    if (active) {
      container.setAttribute("data-fullscreen", "true");
      container.classList.add(
        "fixed",
        "inset-0",
        "z-50",
        "bg-[var(--color-canvas)]",
        "p-3",
        "sm:p-5",
        "flex",
        "flex-col",
        "w-screen",
        "h-dvh"
      );

      exitBar?.classList.remove("hidden");
      exitBar?.classList.add("flex");

      config.defaultGridClasses.forEach((cls) => grid.classList.remove(cls));
      grid.classList.add("flex-1", "min-h-0", "mb-0");

      document.body.classList.add("overflow-hidden");
      applyViewMode(initialView);
      updateToggleButtons(true);

      window.showToast?.("Full screen active — press Esc or click Exit Fullscreen to return", "info");
    } else {
      container.removeAttribute("data-fullscreen");
      container.classList.remove(
        "fixed",
        "inset-0",
        "z-50",
        "bg-[var(--color-canvas)]",
        "p-3",
        "sm:p-5",
        "flex",
        "flex-col",
        "w-screen",
        "h-dvh"
      );

      exitBar?.classList.add("hidden");
      exitBar?.classList.remove("flex");

      grid.classList.remove("flex-1", "min-h-0", "mb-0");
      config.defaultGridClasses.forEach((cls) => grid.classList.add(cls));

      document.body.classList.remove("overflow-hidden");
      applyViewMode("split");
      updateToggleButtons(false);
    }

    requestAnimationFrame(() => config.onResize?.());
  };

  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isFullscreen) {
        setFullscreen(false);
      } else {
        setFullscreen(true, "split");
      }
    });
  });

  exitBtn?.addEventListener("click", () => setFullscreen(false));

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetView = btn.getAttribute("data-fs-view") as FullscreenViewMode | null;
      if (targetView) {
        applyViewMode(targetView);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isFullscreen) {
      e.preventDefault();
      setFullscreen(false);
    }
  });
}
