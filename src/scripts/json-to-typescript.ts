import { createCodeEditor, type EditorInstance } from "./editor";
import { initWorkspaceFullscreen } from "./fullscreen";
import { parseJson } from "../lib/parser/parseJson";
import { inferFromSamples } from "../lib/inference/mergeSamples";
import { generateTypeScript, defaultTypeScriptOptions } from "../lib/generators/typescript/generateTypes";
import { downloadFile } from "../lib/utils/download";
import { copyToClipboard } from "../lib/utils/clipboard";
import { readFileAsText } from "../lib/utils/fileHelpers";
import type { TypeScriptOptions, TsDeclarationType, UnknownFallback } from "../types/generator";
import type { InferenceReport } from "../types/schema";

const DEFAULT_SAMPLE_1 = JSON.stringify(
  {
    id: 1,
    name: "Ranjan Mishra",
    email: "ranjan@example.com",
    active: true,
    role: "admin",
    tags: ["developer", "typescript"],
    profile: {
      bio: "Senior engineer building developer tools",
      location: "San Francisco, CA",
      website: "https://jsontoconverter.com"
    }
  },
  null,
  2
);

const DEFAULT_SAMPLE_2 = JSON.stringify(
  {
    id: 2,
    name: "Aman Gupta",
    phone: "+1-555-0199",
    active: false,
    role: "contributor",
    tags: ["designer"],
    profile: {
      bio: null,
      location: "London, UK",
      website: null
    }
  },
  null,
  2
);

interface SampleItem {
  id: string;
  name: string;
  raw: string;
}

export class JsonToTypeScriptController {
  private samples: SampleItem[] = [
    { id: "sample-1", name: "Sample 1", raw: DEFAULT_SAMPLE_1 },
  ];
  private currentSampleIndex = 0;
  private inputEditor?: EditorInstance;
  private outputEditor?: EditorInstance;
  private worker?: Worker;
  private debounceTimer: number | null = null;
  private currentRequestId = 0;
  private isProcessing = false;

  private options: TypeScriptOptions = {
    ...defaultTypeScriptOptions,
    rootName: "User",
  };

  init() {
    this.initEditors();
    this.initWorker();
    this.initSampleTabs();
    this.initOptionControls();
    this.initActionButtons();
    this.initMobileTabs();
    this.initFullscreen();
    this.runConversion();
  }

  private initFullscreen() {
    initWorkspaceFullscreen({
      containerId: "workspace-fullscreen-container",
      gridId: "workspace-grid",
      inputPaneId: "pane-input",
      outputPaneId: "pane-output",
      toggleButtonIds: ["btn-expand-input", "btn-expand-output"],
      defaultGridClasses: ["h-[640px]", "lg:h-[700px]", "mb-6"],
      onResize: () => {
        this.inputEditor?.view.requestMeasure();
        this.outputEditor?.view.requestMeasure();
      },
    });
  }

  private setProcessing(processing: boolean) {
    this.isProcessing = processing;
    const badge = document.querySelector("#pane-output [class*='badge'], #pane-output span.text-xs");
    if (badge) {
      if (processing) {
        badge.setAttribute("data-prev-text", badge.textContent || "");
        badge.textContent = "Processing...";
        badge.classList.add("animate-pulse", "text-blue-500");
      } else {
        const prev = badge.getAttribute("data-prev-text");
        if (prev) badge.textContent = prev;
        badge.classList.remove("animate-pulse", "text-blue-500");
      }
    }
  }

  private initEditors() {
    const inputContainer = document.getElementById("json-input-editor");
    const outputContainer = document.getElementById("ts-output-editor");
    const isDark = document.documentElement.classList.contains("dark");

    if (inputContainer) {
      this.inputEditor = createCodeEditor(inputContainer, {
        initialValue: this.samples[0].raw,
        language: "json",
        isDark,
        onChange: (val) => {
          this.samples[this.currentSampleIndex].raw = val;
          this.scheduleConversion();
        },
      });
    }

    if (outputContainer) {
      this.outputEditor = createCodeEditor(outputContainer, {
        initialValue: "// Generating TypeScript interfaces...",
        language: "typescript",
        readOnly: true,
        isDark,
      });
    }

    window.addEventListener("theme-changed", () => {
      // Re-initialize editor theme if needed
    });
  }

  private initWorker() {
    if (typeof Worker !== "undefined") {
      try {
        this.worker = new Worker(
          new URL("../workers/inference.worker.ts", import.meta.url),
          { type: "module" }
        );
        this.worker.onmessage = (e) => {
          const res = e.data;
          if (res.id !== String(this.currentRequestId)) return; // Discard stale responses
          this.setProcessing(false);
          requestAnimationFrame(() => {
            if (res.success && res.code) {
              this.outputEditor?.setValue(res.code);
              if (res.report) {
                this.renderReport(res.report as InferenceReport);
              }
            } else if (res.error) {
              this.outputEditor?.setValue(`// Parser Error:\n// ${res.error}`);
            }
          });
        };
        this.worker.onerror = () => {
          this.setProcessing(false);
        };
      } catch {
        this.worker = undefined;
      }
    }
  }

  private initSampleTabs() {
    const tabsList = document.getElementById("sample-tabs-list");
    const addBtn = document.getElementById("btn-add-sample");

    addBtn?.addEventListener("click", () => {
      if (this.samples.length >= 20) {
        window.showToast("Maximum of 20 samples reached.", "error");
        return;
      }
      const newIdx = this.samples.length + 1;
      this.samples.push({
        id: `sample-${newIdx}`,
        name: `Sample ${newIdx}`,
        raw: "{\n  \n}",
      });
      this.renderSampleTabs();
      this.switchSample(this.samples.length - 1);
    });

    this.renderSampleTabs();
  }

  private renderSampleTabs() {
    const tabsList = document.getElementById("sample-tabs-list");
    if (!tabsList) return;

    tabsList.innerHTML = "";

    this.samples.forEach((sample, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sample-tab-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs sm:text-sm font-medium transition-all ${
        idx === this.currentSampleIndex
          ? "bg-[var(--color-canvas-elevated)] border border-[var(--color-hairline)] text-[var(--color-ink)] shadow-xs"
          : "text-[var(--color-mute)] hover:text-[var(--color-ink)]"
      }`;

      btn.innerHTML = `<span>${sample.name}</span>`;

      if (this.samples.length > 1) {
        const closeBtn = document.createElement("span");
        closeBtn.innerHTML = "&times;";
        closeBtn.className = "text-xs hover:text-red-500 font-bold ml-1";
        closeBtn.onclick = (e) => {
          e.stopPropagation();
          this.removeSample(idx);
        };
        btn.appendChild(closeBtn);
      }

      btn.onclick = () => this.switchSample(idx);
      tabsList.appendChild(btn);
    });
  }

  private switchSample(index: number) {
    this.currentSampleIndex = index;
    this.inputEditor?.setValue(this.samples[index].raw);
    this.renderSampleTabs();
  }

  private removeSample(index: number) {
    if (this.samples.length <= 1) return;
    this.samples.splice(index, 1);
    if (this.currentSampleIndex >= this.samples.length) {
      this.currentSampleIndex = this.samples.length - 1;
    }
    this.renderSampleTabs();
    this.switchSample(this.currentSampleIndex);
    this.runConversion();
  }

  private initOptionControls() {
    const rootNameInput = document.getElementById("opt-root-name") as HTMLInputElement;
    const declTypeSelect = document.getElementById("opt-decl-type") as HTMLSelectElement;
    const exportCheck = document.getElementById("opt-export") as HTMLInputElement;
    const readonlyCheck = document.getElementById("opt-readonly") as HTMLInputElement;
    const unknownSelect = document.getElementById("opt-unknown") as HTMLSelectElement;

    rootNameInput?.addEventListener("input", (e) => {
      this.options.rootName = (e.target as HTMLInputElement).value.trim() || "Root";
      this.scheduleConversion();
    });

    declTypeSelect?.addEventListener("change", (e) => {
      this.options.declarationType = (e.target as HTMLSelectElement).value as TsDeclarationType;
      this.runConversion();
    });

    exportCheck?.addEventListener("change", (e) => {
      this.options.exportDeclaration = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    readonlyCheck?.addEventListener("change", (e) => {
      this.options.readonlyProps = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    unknownSelect?.addEventListener("change", (e) => {
      this.options.unknownFallback = (e.target as HTMLSelectElement).value as UnknownFallback;
      this.runConversion();
    });
  }

  private initActionButtons() {
    const copyBtn = document.getElementById("btn-copy-ts");
    const downloadBtn = document.getElementById("btn-download-ts");
    const downloadDtsBtn = document.getElementById("btn-download-dts");
    const uploadInput = document.getElementById("upload-json-file") as HTMLInputElement;
    const clearBtn = document.getElementById("btn-clear-json");
    const exampleBtn = document.getElementById("btn-load-example");

    copyBtn?.addEventListener("click", async () => {
      const code = this.outputEditor?.getValue() || "";
      const ok = await copyToClipboard(code);
      if (ok) window.showToast("TypeScript copied to clipboard!");
    });

    downloadBtn?.addEventListener("click", () => {
      const code = this.outputEditor?.getValue() || "";
      const filename = `${(this.options.rootName || "types").toLowerCase()}.ts`;
      downloadFile(code, filename, "text/plain;charset=utf-8");
      window.showToast(`Downloaded ${filename}`);
    });

    downloadDtsBtn?.addEventListener("click", () => {
      const code = this.outputEditor?.getValue() || "";
      const filename = `${(this.options.rootName || "types").toLowerCase()}.d.ts`;
      downloadFile(code, filename, "text/plain;charset=utf-8");
      window.showToast(`Downloaded ${filename}`);
    });

    clearBtn?.addEventListener("click", () => {
      this.inputEditor?.setValue("{\n  \n}");
      this.samples[this.currentSampleIndex].raw = "{\n  \n}";
      this.runConversion();
      window.showToast("Input cleared");
    });

    exampleBtn?.addEventListener("click", () => {
      this.inputEditor?.setValue(DEFAULT_SAMPLE_1);
      this.samples[this.currentSampleIndex].raw = DEFAULT_SAMPLE_1;
      this.runConversion();
      window.showToast("Loaded example JSON");
    });

    uploadInput?.addEventListener("change", async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const res = await readFileAsText(file);
        this.inputEditor?.setValue(res.content);
        this.samples[this.currentSampleIndex].raw = res.content;
        this.samples[this.currentSampleIndex].name = file.name.replace(/\.[^/.]+$/, "");
        this.renderSampleTabs();
        this.runConversion();
        window.showToast(`Loaded ${file.name}`);
      } catch (err) {
        window.showToast("Failed to read file", "error");
      }
    });

    // Drag and drop onto editor
    const dropZone = document.getElementById("json-input-editor");
    dropZone?.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("ring-2", "ring-blue-500");
    });
    dropZone?.addEventListener("dragleave", () => {
      dropZone.classList.remove("ring-2", "ring-blue-500");
    });
    dropZone?.addEventListener("drop", async (e) => {
      e.preventDefault();
      dropZone.classList.remove("ring-2", "ring-blue-500");
      const file = e.dataTransfer?.files[0];
      if (file) {
        const res = await readFileAsText(file);
        this.inputEditor?.setValue(res.content);
        this.samples[this.currentSampleIndex].raw = res.content;
        this.runConversion();
        window.showToast(`Loaded ${file.name}`);
      }
    });
  }

  private initMobileTabs() {
    const tabBtns = document.querySelectorAll(".mobile-tab-btn");
    const inputPane = document.getElementById("pane-input");
    const outputPane = document.getElementById("pane-output");
    const reportPane = document.getElementById("pane-report");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        tabBtns.forEach((b) => {
          b.classList.remove("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
          b.classList.add("text-[var(--color-mute)]");
        });
        btn.classList.add("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
        btn.classList.remove("text-[var(--color-mute)]");

        if (inputPane && outputPane && reportPane) {
          inputPane.classList.add("hidden", "lg:flex");
          outputPane.classList.add("hidden", "lg:flex");
          reportPane.classList.add("hidden", "lg:block");

          if (target === "tab-input") inputPane.classList.remove("hidden");
          if (target === "tab-output") outputPane.classList.remove("hidden");
          if (target === "tab-report") reportPane.classList.remove("hidden");
        }
      });
    });
  }

  private scheduleConversion() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = window.setTimeout(() => this.runConversion(), 180);
  }

  private runConversion() {
    let totalChars = 0;
    for (const s of this.samples) {
      totalChars += s.raw.length;
    }

    if (totalChars > 2 * 1024 * 1024) {
      this.outputEditor?.setValue(
        `// Payload Too Large:\n// Input exceeds 2 MB limit (${(totalChars / (1024 * 1024)).toFixed(2)} MB). Please reduce input size for optimal browser performance.`
      );
      window.showToast?.("Input exceeds 2 MB limit.", "error");
      return;
    }

    if (totalChars > 30000 && this.worker) {
      this.currentRequestId++;
      const reqId = String(this.currentRequestId);
      this.setProcessing(true);
      this.worker.postMessage({
        id: reqId,
        type: "typescript",
        samples: this.samples,
        tsOptions: this.options,
      });
      return;
    }

    const validDataSamples: unknown[] = [];

    for (let i = 0; i < this.samples.length; i++) {
      const parseResult = parseJson(this.samples[i].raw);
      if (!parseResult.success) {
        this.outputEditor?.setValue(
          `// Syntax Error in ${this.samples[i].name}:\n// ${parseResult.message}`
        );
        return;
      }
      validDataSamples.push(parseResult.data);
    }

    try {
      const { rootNode, report } = inferFromSamples(validDataSamples, true);
      const generated = generateTypeScript(rootNode, this.options, this.samples.length);
      requestAnimationFrame(() => {
        this.outputEditor?.setValue(generated.code);
        this.renderReport(report);
      });
    } catch (err) {
      this.outputEditor?.setValue(`// Generation Error:\n// ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  private renderReport(report: InferenceReport) {
    const badge = document.getElementById("report-sample-count-badge");
    const totalFields = document.getElementById("metric-total-fields");
    const requiredFields = document.getElementById("metric-required-fields");
    const optionalFields = document.getElementById("metric-optional-fields");
    const nullableFields = document.getElementById("metric-nullable-fields");
    const unionTypes = document.getElementById("metric-union-types");
    const nestedObjects = document.getElementById("metric-nested-objects");
    const tbody = document.getElementById("field-observations-tbody");

    if (badge) badge.textContent = `${report.sampleCount} ${report.sampleCount === 1 ? "sample" : "samples"} analyzed`;
    if (totalFields) totalFields.textContent = String(report.totalFields);
    if (requiredFields) requiredFields.textContent = String(report.requiredFields);
    if (optionalFields) optionalFields.textContent = String(report.optionalFields);
    if (nullableFields) nullableFields.textContent = String(report.nullableFields);
    if (unionTypes) unionTypes.textContent = String(report.unionTypes);
    if (nestedObjects) nestedObjects.textContent = String(report.nestedObjects);

    if (tbody) {
      if (report.fieldObservations.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-[var(--color-mute)] font-sans">No fields detected.</td></tr>`;
        return;
      }

      tbody.innerHTML = report.fieldObservations
        .map((obs) => {
          const pct = Math.round((obs.count / obs.total) * 100);
          const flagBadges: string[] = [];
          if (obs.optional) flagBadges.push(`<span class="px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-[9px]">optional</span>`);
          if (obs.nullable) flagBadges.push(`<span class="px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800 text-[9px]">nullable</span>`);
          if (!obs.optional && !obs.nullable) flagBadges.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[9px]">required</span>`);

          return `
            <tr class="hover:bg-[var(--color-canvas-subtle)] transition-colors">
              <td class="p-2 font-semibold text-[var(--color-ink)]">${obs.path}</td>
              <td class="p-2 text-blue-600 dark:text-blue-400">${obs.typeSummary}</td>
              <td class="p-2">
                <div class="flex items-center gap-2">
                  <div class="w-16 h-1.5 rounded-full bg-[var(--color-hairline)] overflow-hidden">
                    <div class="h-full bg-[var(--color-ink)]" style="width: ${pct}%"></div>
                  </div>
                  <span class="text-[10px] text-[var(--color-mute)]">${obs.count}/${obs.total} (${pct}%)</span>
                </div>
              </td>
              <td class="p-2 flex gap-1">${flagBadges.join(" ")}</td>
            </tr>
          `;
        })
        .join("");
    }
  }
}

if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const controller = new JsonToTypeScriptController();
    controller.init();
  });
}
