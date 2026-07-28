import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Play, RotateCcw, Save, Terminal, Code2 } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/student/playground")({
  head: () => ({
    meta: [
      { title: "Code Playground — Student Portal" },
      { name: "description", content: "A free-form coding playground to experiment, run, and save snippets in your favourite language." },
      { property: "og:title", content: "Code Playground" },
      { property: "og:description", content: "Write, run and iterate on code in a distraction-free workspace." },
    ],
  }),
  component: Playground,
});

type Lang = "javascript" | "typescript" | "python" | "java" | "cpp";

const starters: Record<Lang, string> = {
  javascript: `// JavaScript playground\nfunction greet(name) {\n  return \`Hello, \${name}!\`;\n}\n\nconsole.log(greet("Aditi"));\n`,
  typescript: `// TypeScript playground\nfunction sum(a: number, b: number): number {\n  return a + b;\n}\n\nconsole.log(sum(2, 3));\n`,
  python: `# Python playground\ndef greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("Aditi"))\n`,
  java: `// Java playground\npublic class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Aditi!");\n  }\n}\n`,
  cpp: `// C++ playground\n#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello, Aditi!" << endl;\n  return 0;\n}\n`,
};

const langLabel: Record<Lang, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  java: "Java",
  cpp: "C++",
};

function Playground() {
  const [lang, setLang] = useState<Lang>("javascript");
  const [code, setCode] = useState<string>(starters.javascript);
  const [output, setOutput] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [saved, setSaved] = useState(false);

  const lineCount = useMemo(() => code.split("\n").length, [code]);

  const handleLangChange = (v: string) => {
    const next = v as Lang;
    setLang(next);
    setCode(starters[next]);
    setOutput("");
  };

  const run = () => {
    setRunning(true);
    setOutput("");
    setTimeout(() => {
      if (lang === "javascript") {
        const logs: string[] = [];
        const origLog = console.log;
        try {
          console.log = (...args) => {
            logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" "));
          };
          // eslint-disable-next-line no-new-func
          const result = new Function(code)();
          if (result !== undefined) logs.push(String(result));
          setOutput(logs.join("\n") || "// Program finished with no output");
        } catch (err) {
          setOutput(`Error: ${(err as Error).message}`);
        } finally {
          console.log = origLog;
        }
      } else {
        setOutput(
          `[Simulated ${langLabel[lang]} runtime]\n` +
            `Compiled successfully.\n` +
            `Program executed in 0.${Math.floor(Math.random() * 90 + 10)}s\n` +
            `→ Hook up a real ${langLabel[lang]} runner to see live output.`,
        );
      }
      setRunning(false);
    }, 400);
  };

  const reset = () => {
    setCode(starters[lang]);
    setOutput("");
  };

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div>
      <PageHeader
        title="Code Playground"
        description="A blank canvas to experiment. Pick a language, write code, and run it."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base">Untitled snippet</CardTitle>
              <div className="text-xs text-muted-foreground">
                {lineCount} lines · {code.length} chars
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={lang} onValueChange={handleLangChange}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(starters) as Lang[]).map((l) => (
                  <SelectItem key={l} value={l}>{langLabel[l]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reset
            </Button>
            <Button variant="outline" size="sm" onClick={save}>
              <Save className="mr-1 h-3.5 w-3.5" /> {saved ? "Saved" : "Save"}
            </Button>
            <Button size="sm" onClick={run} disabled={running}>
              <Play className="mr-1 h-3.5 w-3.5" /> {running ? "Running…" : "Run"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border bg-muted/30">
            <div className="flex items-center justify-between border-b px-3 py-2 text-xs text-muted-foreground">
              <span>editor.{lang === "typescript" ? "ts" : lang === "javascript" ? "js" : lang === "python" ? "py" : lang === "java" ? "java" : "cpp"}</span>
              <Badge variant="secondary" className="text-[10px]">{langLabel[lang]}</Badge>
            </div>
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="min-h-[380px] resize-y rounded-none border-0 bg-transparent font-mono text-xs leading-relaxed focus-visible:ring-0"
            />
          </div>
          <div className="rounded-lg border bg-background">
            <div className="flex items-center justify-between border-b px-3 py-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5" /> Output
              </span>
              {running && <span className="text-primary">● running</span>}
            </div>
            <pre className="min-h-[380px] whitespace-pre-wrap px-3 py-2 font-mono text-xs leading-relaxed text-foreground/90">
              {output || "// Press Run to see output here"}
            </pre>
          </div>
        </CardContent>
      </Card>

      <p className="mt-3 text-xs text-muted-foreground">
        Tip: JavaScript runs in-browser. Other languages return a simulated response until a runtime is wired up.
      </p>
    </div>
  );
}
