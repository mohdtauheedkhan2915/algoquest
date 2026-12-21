import type { ReactNode } from 'react';

const PYTHON_KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally',
  'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
]);

const PYTHON_BUILTINS = new Set([
  'abs', 'all', 'any', 'bool', 'dict', 'divmod', 'enumerate', 'float', 'int',
  'len', 'list', 'map', 'max', 'min', 'ord', 'print', 'range', 'reversed',
  'set', 'sorted', 'str', 'sum', 'tuple', 'zip',
]);

// Safe single-pass regex tokenizer (zero innerHTML / XSS surface)
const TOKEN_REGEX =
  /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:_\d+)*\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function PythonCode({ code, className = '' }: { code: string; className?: string }) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  TOKEN_REGEX.lastIndex = 0;
  while ((match = TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('#')) {
      nodes.push(
        <span key={idx++} className="italic text-stone-400 dark:text-neutral-500">
          {token}
        </span>
      );
    } else if (
      token.startsWith('"') ||
      token.startsWith("'")
    ) {
      nodes.push(
        <span key={idx++} className="text-teal-700 dark:text-teal-300">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      nodes.push(
        <span key={idx++} className="text-amber-700 dark:text-amber-300">
          {token}
        </span>
      );
    } else if (PYTHON_KEYWORDS.has(token)) {
      nodes.push(
        <span key={idx++} className="font-semibold text-brand">
          {token}
        </span>
      );
    } else if (PYTHON_BUILTINS.has(token)) {
      nodes.push(
        <span key={idx++} className="text-purple-700 dark:text-purple-300">
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }

  return <code className={className}>{nodes}</code>;
}
