import { createCodeEditor, type EditorInstance } from "./editor";
import { initWorkspaceFullscreen } from "./fullscreen";
import { parseJson } from "../lib/parser/parseJson";
import { convertJsonToCsv, defaultCsvOptions } from "../lib/csv/jsonToCsv";
import { downloadFile } from "../lib/utils/download";
import { copyToClipboard } from "../lib/utils/clipboard";
import { formatBytes } from "../lib/utils/formatBytes";
import { readFileAsText } from "../lib/utils/fileHelpers";
import type { CsvOptions, CsvResult, CsvDelimiter, CsvLineEnding } from "../types/csv";

const DEFAULT_CSV_SAMPLE = JSON.stringify(
  [
    {
      id: 1,
      name: "Ranjan Mishra",
      email: "ranjan@example.com",
      phone: "+1-555-0199",
      role: "Lead Architect",
      salary: 145000,
      active: true,
      address: {
        city: "San Francisco",
        state: "CA",
        country: "USA"
      },
      skills: ["Astro", "TypeScript", "Tailwind"]
    },
    {
      id: 2,
      name: "Aman Gupta",
      email: "aman@example.com",
      phone: null,
      role: "Product Designer",
      salary: 120000,
      active: true,
      address: {
        city: "London",
        state: "Greater London",
        country: "UK"
      },
      skills: ["UI/UX", "Figma", "Design Systems"]
    },
    {
      id: 3,
      name: "Sophia Chen",
      email: "sophia@example.com",
      phone: "+1-555-0248",
      role: "Full Stack Engineer",
      salary: 135000,
      active: false,
      address: {
        city: "Toronto",
        state: "ON",
        country: "Canada"
      },
      skills: ["React", "Node.js", "PostgreSQL"]
    }
  ],
  null,
  2
);

export class JsonToCsvController {
  private inputEditor?: EditorInstance;
  private rawOutputEditor?: EditorInstance;
  private currentRawJson = DEFAULT_CSV_SAMPLE;
  private currentCsvResult?: CsvResult;
  private worker?: Worker;
  private debounceTimer: number | null = null;
  private currentRequestId = 0;
  private isProcessing = false;
  private activeView: "preview" | "raw" = "preview";

  private options: CsvOptions = {
    ...defaultCsvOptions,
    customFileName: "export.csv",
  };

  init() {
    this.initEditors();
    this.initWorker();
    this.initOptionControls();
    this.initActionButtons();
    this.initViewToggles();
    this.initMobileTabs();
    this.initFullscreen();
    this.runConversion();
  }

  private initFullscreen() {
    initWorkspaceFullscreen({
      containerId: "workspace-fullscreen-container",
      gridId: "workspace-grid",
      inputPaneId: "pane-csv-input",
      outputPaneId: "pane-csv-output",
      toggleButtonIds: ["btn-expand-csv-input", "btn-expand-csv-output"],
      defaultGridClasses: ["h-[680px]", "lg:h-[780px]", "mb-6"],
      onResize: () => {
        this.inputEditor?.view.requestMeasure();
        this.rawOutputEditor?.view.requestMeasure();
      },
    });
  }

  private setProcessing(processing: boolean) {
    this.isProcessing = processing;
    const statusBadge = document.getElementById("csv-status-badge");
    if (statusBadge) {
      if (processing) {
        statusBadge.textContent = "Processing...";
        statusBadge.className = "px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-[10px] font-medium animate-pulse";
      } else {
        statusBadge.classList.remove("animate-pulse");
      }
    }
  }

  private initWorker() {
    if (typeof Worker !== "undefined") {
      try {
        this.worker = new Worker(
          new URL("../workers/csv.worker.ts", import.meta.url),
          { type: "module" }
        );
        this.worker.onmessage = (e) => {
          const res = e.data;
          if (res.id !== String(this.currentRequestId)) return; // Discard stale responses
          this.setProcessing(false);
          requestAnimationFrame(() => {
            if (res.success && res.csv !== undefined) {
              this.rawOutputEditor?.setValue(res.csv);
              this.renderTable(res.headers || [], res.previewRows || []);
              if (res.stats) {
                this.renderStatistics(res.stats);
              }
            } else if (res.error) {
              this.renderError(res.error);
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
    const inputContainer = document.getElementById("json-csv-input-editor");
    const rawContainer = document.getElementById("csv-raw-output-editor");
    const isDark = document.documentElement.classList.contains("dark");

    if (inputContainer) {
      this.inputEditor = createCodeEditor(inputContainer, {
        initialValue: this.currentRawJson,
        language: "json",
        isDark,
        onChange: (val) => {
          this.currentRawJson = val;
          this.scheduleConversion();
        },
      });
    }

    if (rawContainer) {
      this.rawOutputEditor = createCodeEditor(rawContainer, {
        initialValue: "",
        language: "text",
        readOnly: true,
        isDark,
      });
    }
  }

  private initOptionControls() {
    const delimiterSelect = document.getElementById("opt-delimiter") as HTMLSelectElement;
    const lineEndingSelect = document.getElementById("opt-line-ending") as HTMLSelectElement;
    const filenameInput = document.getElementById("opt-filename") as HTMLInputElement;
    const previewLimitSelect = document.getElementById("opt-preview-limit") as HTMLSelectElement;
    const headersCheck = document.getElementById("opt-include-headers") as HTMLInputElement;
    const flattenCheck = document.getElementById("opt-flatten-nested") as HTMLInputElement;
    const nullEmptyCheck = document.getElementById("opt-null-empty") as HTMLInputElement;
    const bomCheck = document.getElementById("opt-include-bom") as HTMLInputElement;
    const formulaCheck = document.getElementById("opt-formula-protection") as HTMLInputElement;

    delimiterSelect?.addEventListener("change", (e) => {
      this.options.delimiter = (e.target as HTMLSelectElement).value as CsvDelimiter;
      this.runConversion();
    });

    lineEndingSelect?.addEventListener("change", (e) => {
      this.options.lineEnding = (e.target as HTMLSelectElement).value as CsvLineEnding;
      this.runConversion();
    });

    filenameInput?.addEventListener("input", (e) => {
      let val = (e.target as HTMLInputElement).value.trim();
      if (!val.endsWith(".csv")) val += ".csv";
      this.options.customFileName = val;
    });

    previewLimitSelect?.addEventListener("change", (e) => {
      this.options.previewRowLimit = parseInt((e.target as HTMLSelectElement).value, 10);
      this.runConversion();
    });

    headersCheck?.addEventListener("change", (e) => {
      this.options.includeHeaders = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    flattenCheck?.addEventListener("change", (e) => {
      this.options.flattenNested = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    nullEmptyCheck?.addEventListener("change", (e) => {
      this.options.nullAsEmpty = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    bomCheck?.addEventListener("change", (e) => {
      this.options.includeBom = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });

    formulaCheck?.addEventListener("change", (e) => {
      this.options.formulaProtection = (e.target as HTMLInputElement).checked;
      this.runConversion();
    });
  }

  private initActionButtons() {
    const copyBtn = document.getElementById("btn-copy-csv");
    const downloadBtn = document.getElementById("btn-download-csv");
    const clearBtn = document.getElementById("btn-clear-csv-json");
    const exampleBtn = document.getElementById("btn-example-csv-json");
    const uploadInput = document.getElementById("upload-csv-json-file") as HTMLInputElement;

    copyBtn?.addEventListener("click", async () => {
      if (!this.currentCsvResult) return;
      const ok = await copyToClipboard(this.currentCsvResult.csv);
      if (ok) window.showToast("CSV copied to clipboard!");
    });

    downloadBtn?.addEventListener("click", () => {
      if (!this.currentCsvResult) return;
      const filename = this.options.customFileName || "export.csv";
      downloadFile(this.currentCsvResult.csv, filename, "text/csv;charset=utf-8");
      window.showToast(`Downloaded ${filename} (${this.currentCsvResult.stats.totalRecords} records)`);
    });

    clearBtn?.addEventListener("click", () => {
      this.inputEditor?.setValue("[\n  \n]");
      this.currentRawJson = "[\n  \n]";
      this.runConversion();
      window.showToast("Input cleared");
    });

    exampleBtn?.addEventListener("click", () => {
      this.inputEditor?.setValue(DEFAULT_CSV_SAMPLE);
      this.currentRawJson = DEFAULT_CSV_SAMPLE;
      this.runConversion();
      window.showToast("Loaded sample spreadsheet data");
    });

    uploadInput?.addEventListener("change", async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const res = await readFileAsText(file);
        this.inputEditor?.setValue(res.content);
        this.currentRawJson = res.content;
        this.options.customFileName = file.name.replace(/\.[^/.]+$/, "") + ".csv";
        const fnameInput = document.getElementById("opt-filename") as HTMLInputElement;
        if (fnameInput) fnameInput.value = this.options.customFileName;
        this.runConversion();
        window.showToast(`Loaded ${file.name}`);
      } catch (err) {
        window.showToast("Failed to read file", "error");
      }
    });

    // Drag and drop onto editor
    const dropZone = document.getElementById("json-csv-input-editor");
    dropZone?.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("ring-2", "ring-emerald-500");
    });
    dropZone?.addEventListener("dragleave", () => {
      dropZone.classList.remove("ring-2", "ring-emerald-500");
    });
    dropZone?.addEventListener("drop", async (e) => {
      e.preventDefault();
      dropZone.classList.remove("ring-2", "ring-emerald-500");
      const file = e.dataTransfer?.files[0];
      if (file) {
        const res = await readFileAsText(file);
        this.inputEditor?.setValue(res.content);
        this.currentRawJson = res.content;
        this.runConversion();
        window.showToast(`Loaded ${file.name}`);
      }
    });
  }

  private initViewToggles() {
    const btnPreview = document.getElementById("btn-view-preview");
    const btnRaw = document.getElementById("btn-view-raw");
    const panePreview = document.getElementById("pane-csv-table");
    const paneRaw = document.getElementById("pane-csv-raw");

    btnPreview?.addEventListener("click", () => {
      this.activeView = "preview";
      btnPreview.classList.add("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
      btnPreview.classList.remove("text-[var(--color-mute)]");
      btnRaw?.classList.remove("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
      btnRaw?.classList.add("text-[var(--color-mute)]");

      panePreview?.classList.remove("hidden");
      paneRaw?.classList.add("hidden");
    });

    btnRaw?.addEventListener("click", () => {
      this.activeView = "raw";
      btnRaw.classList.add("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
      btnRaw.classList.remove("text-[var(--color-mute)]");
      btnPreview?.classList.remove("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
      btnPreview?.classList.add("text-[var(--color-mute)]");

      paneRaw?.classList.remove("hidden");
      panePreview?.classList.add("hidden");
    });
  }

  private initMobileTabs() {
    const tabBtns = document.querySelectorAll(".mobile-tab-btn");
    const inputPane = document.getElementById("pane-csv-input");
    const outputPane = document.getElementById("pane-csv-output");
    const tablePane = document.getElementById("pane-csv-table");
    const rawPane = document.getElementById("pane-csv-raw");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        tabBtns.forEach((b) => {
          b.classList.remove("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
          b.classList.add("text-[var(--color-mute)]");
        });
        btn.classList.add("bg-[var(--color-canvas-elevated)]", "text-[var(--color-ink)]", "font-semibold");
        btn.classList.remove("text-[var(--color-mute)]");

        if (inputPane && outputPane && tablePane && rawPane) {
          inputPane.classList.add("hidden", "lg:flex");
          outputPane.classList.add("hidden", "lg:flex");

          if (target === "tab-input") {
            inputPane.classList.remove("hidden");
          } else if (target === "tab-preview") {
            outputPane.classList.remove("hidden");
            tablePane.classList.remove("hidden");
            rawPane.classList.add("hidden");
          } else if (target === "tab-raw") {
            outputPane.classList.remove("hidden");
            rawPane.classList.remove("hidden");
            tablePane.classList.add("hidden");
            requestAnimationFrame(() => this.rawOutputEditor?.view.requestMeasure());
          }
        }
      });
    });
  }

  private scheduleConversion() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = window.setTimeout(() => this.runConversion(), 180);
  }

  private runConversion() {
    if (this.currentRawJson.length > 5 * 1024 * 1024) {
      this.renderError(
        `Input exceeds 5 MB limit (${(this.currentRawJson.length / (1024 * 1024)).toFixed(2)} MB). Please reduce file size for optimal browser performance.`
      );
      window.showToast?.("Input exceeds 5 MB limit.", "error");
      return;
    }

    if (this.currentRawJson.length > 30000 && this.worker) {
      this.currentRequestId++;
      const reqId = String(this.currentRequestId);
      this.setProcessing(true);
      this.worker.postMessage({
        id: reqId,
        rawJson: this.currentRawJson,
        options: this.options,
      });
      return;
    }

    const parseResult = parseJson(this.currentRawJson, { maxSizeBytes: 5 * 1024 * 1024 });

    if (!parseResult.success) {
      this.renderError(parseResult.message);
      return;
    }

    try {
      const result = convertJsonToCsv(parseResult.data, this.options);
      this.currentCsvResult = result;
      requestAnimationFrame(() => {
        this.rawOutputEditor?.setValue(result.csv);
        this.renderTable(result.headers, result.previewRows);
        this.renderStatistics(result.stats);
      });
    } catch (err) {
      this.renderError(err instanceof Error ? err.message : String(err));
    }
  }

  private renderError(message: string) {
    const tbody = document.getElementById("csv-table-tbody");
    const statusBadge = document.getElementById("csv-status-badge");

    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="2" class="p-8 text-center text-red-500 font-sans">
            <strong>JSON Error:</strong> ${message}
          </td>
        </tr>
      `;
    }

    if (statusBadge) {
      statusBadge.textContent = "Error";
      statusBadge.className = "px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 text-[10px] font-medium";
    }

    this.rawOutputEditor?.setValue(`// Conversion Error:\n// ${message}`);
  }

  private renderTable(headers: string[], rows: string[][]) {
    const thead = document.getElementById("csv-table-thead");
    const tbody = document.getElementById("csv-table-tbody");

    if (thead) {
      thead.innerHTML = `
        <tr>
          <th class="p-2.5 font-mono text-[var(--color-mute)] border-r border-[var(--color-hairline)] w-12 text-center">#</th>
          ${headers.map((h) => `<th class="p-2.5 whitespace-nowrap border-r border-[var(--color-hairline)]">${h}</th>`).join("")}
        </tr>
      `;
    }

    if (tbody) {
      if (rows.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="${headers.length + 1 || 2}" class="p-8 text-center text-[var(--color-mute)] font-sans">
              No tabular records found in JSON input.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = rows
        .map((row, rIdx) => {
          return `
            <tr class="hover:bg-[var(--color-canvas-subtle)] transition-colors">
              <td class="p-2 text-center text-[var(--color-mute)] border-r border-[var(--color-hairline)] select-none">${rIdx + 1}</td>
              ${row
                .map(
                  (cell) =>
                    `<td class="p-2 border-r border-[var(--color-hairline)] whitespace-nowrap overflow-hidden text-ellipsis max-w-xs" title="${cell.replace(/"/g, "&quot;")}">${cell === "" ? '<span class="text-[var(--color-faint)] italic">(empty)</span>' : cell}</td>`
                )
                .join("")}
            </tr>
          `;
        })
        .join("");
    }
  }

  private renderStatistics(stats: CsvResult["stats"]) {
    const recordsEl = document.getElementById("stat-records");
    const columnsEl = document.getElementById("stat-columns");
    const previewedEl = document.getElementById("stat-previewed");
    const flattenedEl = document.getElementById("stat-flattened");
    const sizeEl = document.getElementById("stat-size");
    const badgeEl = document.getElementById("csv-status-badge");

    if (recordsEl) recordsEl.textContent = stats.totalRecords.toLocaleString();
    if (columnsEl) columnsEl.textContent = stats.totalColumns.toLocaleString();
    if (previewedEl) previewedEl.textContent = stats.previewedRows.toLocaleString();
    if (flattenedEl) flattenedEl.textContent = stats.flattenedFieldsCount.toLocaleString();
    if (sizeEl) sizeEl.textContent = formatBytes(stats.fileSizeBytes);

    if (badgeEl) {
      if (stats.status === "success") {
        badgeEl.textContent = "Converted";
        badgeEl.className = "px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-medium";
      } else if (stats.status === "warning") {
        badgeEl.textContent = "Warning";
        badgeEl.className = "px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-[10px] font-medium";
      }
    }
  }
}

if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const controller = new JsonToCsvController();
    controller.init();
  });
}
