import { createCodeEditor, type EditorInstance } from "./editor";
import { initWorkspaceFullscreen } from "./fullscreen";
import { parseJson } from "../lib/parser/parseJson";
import { inferFromSamples } from "../lib/inference/mergeSamples";
import { generateZod, defaultZodOptions } from "../lib/generators/zod/generateZod";
import { validateSamples } from "../lib/validation/validateSamples";
import { downloadFile } from "../lib/utils/download";
import { copyToClipboard } from "../lib/utils/clipboard";
import { readFileAsText } from "../lib/utils/fileHelpers";
import type { ZodOptions, ZodStrictness, ValidationSummary } from "../types/generator";
import type { InferenceReport } from "../types/schema";

const DEFAULT_SAMPLE_1 = JSON.stringify(
  {
    id: 101,
    name: "Ranjan Mishra",
    email: "ranjan@example.com",
    active: true,
    age: 29,
    role: "admin",
    registeredAt: "2026-01-15T09:30:00Z",
    metadata: {
      tags: ["dev", "lead"],
      verified: true
    }
  },
  null,
  2
);

const DEFAULT_SAMPLE_2 = JSON.stringify(
  {
    id: 102,
    name: "Aman Gupta",
    email: "aman@example.com",
    active: false,
    age: null,
    role: "contributor",
    registeredAt: "2026-03-22T14:15:00Z",
    metadata: {
      tags: ["tester"],
      verified: false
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

export class JsonToZodController {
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

  private options: ZodOptions = {
    ...defaultZodOptions,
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
              if (res.validationSummary) {
                this.renderValidation(res.validationSummary as ValidationSummary);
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

  private initEditors() {
    const inputContainer = document.getElementById("json-input-editor");
    const outputContainer = document.getElementById("zod-output-editor");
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
        initialValue: "// Generating Zod 4 schemas...",
        language: "typescript",
        readOnly: true,
        isDark,
      });
    }
  }

  private initSampleTabs() {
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
    const strictnessSelect = document.getElementById("opt-strictness") as HTMLSelectElement;
    const exportCheck = document.getElementById("opt-export") as HTMLInputElement;
    const typeCheck = document.getElementById("opt-generate-type") as HTMLInputElement;

    rootNameInput?.addEventListener("input", (e) => {
      this.options.rootName = (e.target as HTMLInputElement).value.trim() || "User";
      this.scheduleConversion();
    });

    strictnessSelect?.addEventListener("change", (e) => {
      this.options.strictness = (e.target as HTMLSelectElement).value as ZodStrictness;
      this.runConversion();
    });

    exportCheck?.addEventListener("change", (e) => {
      this.options.exportDeclaration = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    typeCheck?.addEventListener("change", (e) => {
      this.options.generateType = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });
  }

  private initActionButtons() {
    const copyBtn = document.getElementById("btn-copy-zod");
    const downloadBtn = document.getElementById("btn-download-zod");
    const uploadInput = document.getElementById("upload-json-file") as HTMLInputElement;
    const clearBtn = document.getElementById("btn-clear-json");
    const exampleBtn = document.getElementById("btn-load-example");

    copyBtn?.addEventListener("click", async () => {
      const code = this.outputEditor?.getValue() || "";
      const ok = await copyToClipboard(code);
      if (ok) window.showToast("Zod 4 schema copied to clipboard!");
    });

    downloadBtn?.addEventListener("click", () => {
      const code = this.outputEditor?.getValue() || "";
      const filename = `${(this.options.rootName || "schema").toLowerCase()}.zod.ts`;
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
        type: "zod",
        samples: this.samples,
        zodOptions: this.options,
      });
      return;
    }

    const parsedSamples: Array<{ name: string; data: unknown }> = [];

    for (let i = 0; i < this.samples.length; i++) {
      const parseResult = parseJson(this.samples[i].raw);
      if (!parseResult.success) {
        this.outputEditor?.setValue(
          `// Syntax Error in ${this.samples[i].name}:\n// ${parseResult.message}`
        );
        return;
      }
      parsedSamples.push({ name: this.samples[i].name, data: parseResult.data });
    }

    try {
      const { rootNode, report } = inferFromSamples(
        parsedSamples.map((s) => s.data),
        true
      );
      const generated = generateZod(rootNode, this.options, this.samples.length);

      // Perform safe in-memory runtime validation
      const validationSummary = validateSamples(
        parsedSamples,
        rootNode,
        this.options
      );

      requestAnimationFrame(() => {
        this.outputEditor?.setValue(generated.code);
        this.renderReport(report);
        this.renderValidation(validationSummary);
      });
    } catch (err) {
      this.outputEditor?.setValue(
        `// Generation Error:\n// ${err instanceof Error ? err.message : String(err)}`
      );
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

  private renderValidation(summary: ValidationSummary) {
    const badge = document.getElementById("validation-success-badge");
    const container = document.getElementById("validation-results-list");

    if (badge) {
      badge.textContent = `${summary.validSamples}/${summary.totalSamples} Valid`;
      if (summary.failedSamples > 0) {
        badge.className = "px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 text-[11px] font-medium border border-amber-200 dark:border-amber-800";
      } else {
        badge.className = "px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium border border-emerald-200 dark:border-emerald-800";
      }
    }

    if (container) {
      container.innerHTML = summary.results
        .map((res) => {
          return `
            <div class="rounded-[6px] border border-[var(--color-hairline)] p-2.5 bg-[var(--color-canvas)]">
              <div class="flex items-center justify-between">
                <span class="font-medium text-[var(--color-ink)] flex items-center gap-1.5">
                  <span class="${res.valid ? "text-emerald-500 font-bold" : "text-red-500 font-bold"}">
                    ${res.valid ? "✓" : "✕"}
                  </span>
                  ${res.sampleName}
                </span>
                <span class="text-[10px] ${res.valid ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 font-medium"}">
                  ${res.valid ? "Passed Validation" : `${res.errors.length} Issue(s)`}
                </span>
              </div>
              ${
                res.errors.length > 0
                  ? `<div class="mt-2 space-y-1 border-t border-[var(--color-hairline)] pt-2 text-[10px] text-red-500 font-mono">
                      ${res.errors.map((e) => `<div>• Path <strong>${e.path}</strong>: ${e.message}</div>`).join("")}
                    </div>`
                  : ""
              }
            </div>
          `;
        })
        .join("");
    }
  }
}

if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const controller = new JsonToZodController();
    controller.init();
  });
}
