import { useState, type ReactNode } from 'react';
import { Check, Copy, Info, AlertTriangle } from 'lucide-react';
import { PythonCode } from './PythonCode';
import { VisualDiagram } from './VisualDiagrams';

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em key={i} className="italic text-ink-muted">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[0.85em] text-ink"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return tok;
  });
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-line">
      <div className="flex items-center justify-between border-b border-line bg-surface-muted px-3.5 py-1.5">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          {lang || 'text'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:text-ink"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <pre className="code-block overflow-x-auto p-4 text-xs leading-relaxed sm:text-[13px]">
        {lang.toLowerCase() === 'python' || lang.toLowerCase() === 'py' ? (
          <PythonCode code={code} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}

export function MarkdownView({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    // Custom visual diagram block
    const diagramMatch = line.trim().match(/^:::diagram\s+([a-z0-9-]+)$/);
    if (diagramMatch?.[1]) {
      blocks.push(<VisualDiagram key={`diag-${i}`} id={diagramMatch[1]} />);
      i += 1;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i]!.trim().startsWith('```')) {
        buf.push(lines[i]!);
        i += 1;
      }
      blocks.push(<CodeBlock key={`code-${i}`} code={buf.join('\n')} lang={lang} />);
      i += 1;
      continue;
    }

    // Headings
    if (line.startsWith('# ')) {
      blocks.push(
        <h1 key={`h1-${i}`} className="mb-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {renderInline(line.slice(2))}
        </h1>
      );
      i += 1;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push(
        <h2 key={`h2-${i}`} className="mb-2 mt-7 text-lg font-bold tracking-tight text-ink sm:text-xl">
          {renderInline(line.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="mb-1.5 mt-5 text-sm font-bold text-ink sm:text-base">
          {renderInline(line.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }

    // Callout blockquote
    if (line.startsWith('>')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i]!.startsWith('>')) {
        qLines.push(lines[i]!.replace(/^>\s?/, ''));
        i += 1;
      }
      const first = qLines[0] ?? '';
      const isWarn = first.startsWith('[!WARNING]');
      const isTip = first.startsWith('[!TIP]');
      const body = isWarn || isTip ? qLines.slice(1) : qLines;
      if (isWarn || isTip) {
        const titleRest = first.replace(/^\[!(WARNING|TIP)\]\s*/, '');
        if (titleRest) body.unshift(titleRest);
      }
      blocks.push(
        <div
          key={`q-${i}`}
          className={`my-4 flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed text-ink-muted ${
            isWarn
              ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/30'
              : 'border-brand-line bg-brand-soft'
          }`}
        >
          {isWarn ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          )}
          <div className="space-y-1">
            {body.map((b, idx) => (
              <p key={idx}>{renderInline(b)}</p>
            ))}
          </div>
        </div>
      );
      continue;
    }

    // Markdown table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1]!)) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.includes('|') && lines[i]!.trim() !== '') {
        rows.push(parseRow(lines[i]!));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="my-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-line bg-surface-muted text-ink">
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} className="px-3.5 py-2.5 font-semibold">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-surface">
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci} className="px-3.5 py-2.5 text-ink-muted">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]!)) {
        items.push(lines[i]!.replace(/^\s*[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-muted">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i]!)) {
        items.push(lines[i]!.replace(/^\s*\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-muted">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i]!.trim() !== '' &&
      !lines[i]!.startsWith('#') &&
      !lines[i]!.startsWith('```') &&
      !lines[i]!.startsWith('>') &&
      !lines[i]!.startsWith(':::') &&
      !/^\s*[-*]\s+/.test(lines[i]!) &&
      !/^\s*\d+\.\s+/.test(lines[i]!)
    ) {
      para.push(lines[i]!);
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="my-2.5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
        {renderInline(para.join(' '))}
      </p>
    );
  }

  return <div>{blocks}</div>;
}
