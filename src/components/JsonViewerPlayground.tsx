import { JsonViewer } from "@/components/json-tree-viewer";
import { useDebouncedState } from "@/hooks/use-debounced-state";
import { parseJsonInput } from "@/lib/json-input";
import { Loader2 } from "lucide-react";
import { lazy, Suspense, useEffect, useId, useMemo, useState } from "react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

const MonacoEditor = lazy(() => import("@monaco-editor/react"));

const sampleData = {
  string: "Hello, world!",
  number: 42,
  boolean: true,
  null: null,
  object: {
    nested: {
      value: "This is nested",
      array: [1, 2, 3],
    },
    empty: {},
  },
  array: [
    "string",
    123,
    false,
    {
      key: "value",
    },
    ["nested", "array"],
  ],
  longText:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam euismod, nisl eget aliquam ultricies, nunc nisl aliquet nunc, quis aliquam nisl nunc quis nisl. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam euismod, nisl eget aliquam ultricies, nunc nisl aliquet nunc, quis aliquam nisl nunc quis nisl.",
  createdAt: new Date("2025-06-26"),
};

export default function JsonViewerPlayground() {
  const panelId = useId();
  const [activePanel, setActivePanel] = useState<"input" | "tree">("input");
  const { theme } = useTheme();
  const [jsonInput, setJsonInput] = useDebouncedState(
    JSON.stringify(sampleData, null, 2),
    200,
  );
  const parsedInput = useMemo(() => parseJsonInput(jsonInput), [jsonInput]);
  const [lastValidData, setLastValidData] = useState<unknown>(sampleData);

  useEffect(() => {
    if (parsedInput.ok) {
      setLastValidData(parsedInput.value);
    }
  }, [parsedInput]);

  return (
    <div className="w-full p-6">
      <div role="group" aria-label="JSON view" className="mb-4 inline-flex gap-1 rounded-lg border bg-muted/40 p-1 lg:hidden">
        {(["input", "tree"] as const).map(panel => (
          <button key={panel} type="button" aria-pressed={activePanel === panel} aria-controls={`${panelId}-${panel}`}
            onClick={() => setActivePanel(panel)}
            className={cn("min-h-10 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2", activePanel === panel ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>
            {panel === "input" ? "Input" : "Tree"}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section id={`${panelId}-input`} aria-label="JSON input" className={cn("min-w-0 border rounded-lg p-4 bg-card flex-col h-[max(20rem,calc(100svh-16rem))] lg:flex lg:h-[calc(100vh-14rem)]", activePanel === "input" ? "flex" : "hidden")}>
          <div className="min-h-0 flex-1">
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center">
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                <span className="sr-only">Loading editor…</span>
              </div>
            }
          >
            <MonacoEditor
              loading={
                <div className="flex flex-1 items-center justify-center">
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                  <span className="sr-only">Loading editor…</span>
                </div>
              }
              height="100%"
              defaultLanguage="json"
              language="json"
              defaultValue={jsonInput}
              onChange={(value) => setJsonInput(value ?? "")}
              theme={theme === "dark" ? "vs-dark" : "light"}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: "off",
                roundedSelection: false,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                lineNumbersMinChars: 3,
                bracketPairColorization: { enabled: true },
              }}
            />
          </Suspense>
          </div>
          {!parsedInput.ok ? (
            <p
              className="mt-3 text-sm text-destructive"
              role="alert"
              aria-live="polite"
            >
              Invalid JSON: {parsedInput.message}
            </p>
          ) : null}
        </section>
        <section id={`${panelId}-tree`} aria-label="JSON tree" className={cn("min-w-0 border rounded-lg p-4 bg-card overflow-auto h-[max(20rem,calc(100svh-16rem))] lg:block lg:h-[calc(100vh-14rem)]", activePanel === "tree" ? "block" : "hidden")}>
          {!parsedInput.ok && <p role="status" className="mb-4 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">Showing the last valid JSON. Fix the input to update this tree.</p>}
          <JsonViewer data={lastValidData} rootName="data" />
        </section>
      </div>
    </div>
  );
}
