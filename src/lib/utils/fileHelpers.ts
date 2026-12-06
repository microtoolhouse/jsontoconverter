export interface FileReadResult {
  content: string;
  filename: string;
  size: number;
}

export function readFileAsText(file: File): Promise<FileReadResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === "string") {
        resolve({
          content,
          filename: file.name,
          size: file.size,
        });
      } else {
        reject(new Error("Unable to read file content as text."));
      }
    };

    reader.onerror = () => {
      reject(new Error(reader.error?.message || "File reading failed."));
    };

    reader.readAsText(file, "UTF-8");
  });
}
