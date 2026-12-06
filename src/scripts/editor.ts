import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { json } from "@codemirror/lang-json";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";

export interface EditorInstance {
  view: EditorView;
  getValue: () => string;
  setValue: (value: string) => void;
  destroy: () => void;
}

export function createCodeEditor(
  container: HTMLElement,
  options: {
    initialValue?: string;
    language?: "json" | "typescript" | "csv" | "text";
    readOnly?: boolean;
    isDark?: boolean;
    onChange?: (value: string) => void;
  } = {}
): EditorInstance {
  const extensions = [basicSetup];

  if (options.language === "json") {
    extensions.push(json());
  } else if (options.language === "typescript") {
    extensions.push(javascript({ typescript: true }));
  }

  if (options.readOnly) {
    extensions.push(EditorState.readOnly.of(true));
  }

  if (options.isDark) {
    extensions.push(oneDark);
  }

  if (options.onChange) {
    extensions.push(
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          options.onChange!(update.state.doc.toString());
        }
      })
    );
  }

  const state = EditorState.create({
    doc: options.initialValue || "",
    extensions,
  });

  const view = new EditorView({
    state,
    parent: container,
  });

  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (val: string) => {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: val },
      });
    },
    destroy: () => view.destroy(),
  };
}
