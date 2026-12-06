export function downloadFile(
  content: string | Blob,
  filename: string,
  mimeType: string = "text/plain;charset=utf-8"
): void {
  if (typeof window === "undefined") return;

  // Crucial fix: Windows registry and browser download extensions (e.g. IDM, video grabbers)
  // map the '.ts' extension to MPEG-2 Transport Stream (video/mp2t).
  // If the MIME type is text/typescript or left ambiguous, download managers capture it
  // as video streams and rename/save them as MP4 files.
  // Forcing 'text/plain;charset=utf-8' guarantees the browser and OS handle it as clean code.
  let effectiveMime = mimeType;
  const lower = filename.toLowerCase();
  if (
    lower.endsWith(".ts") ||
    lower.endsWith(".d.ts") ||
    mimeType.includes("typescript")
  ) {
    effectiveMime = "text/plain;charset=utf-8";
  }

  const blob =
    content instanceof Blob
      ? content
      : new Blob([content], { type: effectiveMime });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.setAttribute("download", filename);
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();

  // Clean up Object URL
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 300);
}
