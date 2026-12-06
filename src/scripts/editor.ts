import { EditorView, basicSetup } from "codemirror";
import { Compartment, EditorState } from "@codemirror/state";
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
  const themeCompartment = new Compartment();
  const extensions = [basicSetup];

  if (options.language === "json") {
    extensions.push(json());
  } else if (options.language === "typescript") {
    extensions.push(javascript({ typescript: true }));
  }

  if (options.readOnly) {
    extensions.push(EditorState.readOnly.of(true));
  }

  extensions.push(themeCompartment.of(options.isDark ? oneDark : []));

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

  const onThemeChange = (e: Event) => {
    const custom = e as CustomEvent<{ isDark?: boolean }>;
    const dark =
      typeof custom.detail?.isDark === "boolean"
        ? custom.detail.isDark
        : document.documentElement.classList.contains("dark");
    view.dispatch({
      effects: themeCompartment.reconfigure(dark ? oneDark : []),
    });
  };

  window.addEventListener("theme-changed", onThemeChange);

  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (val: string) => {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: val },
      });
    },
    destroy: () => {
      window.removeEventListener("theme-changed", onThemeChange);
      view.destroy();
    },
  };
}
