import React from 'react';
import { ShieldCheck, BrainCircuit, AlertCircle, Scale, CheckCircle2 } from 'lucide-react';

interface MarkdownMessageProps {
  content: string;
}

export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({ content }) => {
  // Split into lines/blocks
  const lines = content.split('\n');

  const renderBlocks: React.ReactNode[] = [];
  let tableBuffer: string[] = [];
  let inTable = false;

  const flushTable = (key: string) => {
    if (tableBuffer.length === 0) return null;
    const headerRow = tableBuffer[0];
    const dataRows = tableBuffer.slice(2); // Skip separator row

    const parseCells = (row: string) =>
      row
        .split('|')
        .map((c) => c.trim())
        .filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);

    const headers = parseCells(headerRow);

    const node = (
      <div key={key} className="my-3 overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="py-2 px-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
            {dataRows.map((row, rIdx) => {
              const cells = parseCells(row);
              return (
                <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  {cells.map((c, cIdx) => (
                    <td key={cIdx} className="py-2 px-3">
                      {formatInline(c)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
    tableBuffer = [];
    inTable = false;
    return node;
  };

  const formatInline = (text: string): React.ReactNode => {
    // Bold, italic, code, or inline citation brackets like [1], [2], [GH-CONST-1992]
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`|\[(?:[0-9]+|[A-Z0-9_\-]+)\])/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={idx} className="italic text-slate-700 dark:text-slate-300">{part.slice(1, -1)}</em>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={idx} className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-emerald-800 dark:text-emerald-300">
            {part.slice(1, -1)}
          </code>
        );
      }
      // Inline Citation badge [1], [GH-CONST-1992]
      if (/^\[(?:[0-9]+|[A-Z0-9_\-]+)\]$/.test(part)) {
        return (
          <span
            key={idx}
            className="inline-flex items-center px-1.5 py-0.2 mx-0.5 text-[10px] font-mono font-bold rounded bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 cursor-default select-none"
            title="Verified Grounded Citation Reference"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Table detection
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true;
      tableBuffer.push(trimmed);
      return;
    } else if (inTable) {
      const renderedTable = flushTable(`table-${index}`);
      if (renderedTable) renderBlocks.push(renderedTable);
    }

    // Epistemic Headings
    if (trimmed.startsWith('### FACT')) {
      renderBlocks.push(
        <div key={index} className="flex items-center gap-2 mt-4 mb-2 pb-1 border-b border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <h4 className="text-xs font-mono font-bold tracking-wider uppercase">
            {trimmed.replace(/^###\s*/, '')}
          </h4>
        </div>
      );
      return;
    }

    if (trimmed.startsWith('### ANALYSIS')) {
      renderBlocks.push(
        <div key={index} className="flex items-center gap-2 mt-4 mb-2 pb-1 border-b border-blue-200 dark:border-blue-900/60 text-blue-900 dark:text-blue-300">
          <BrainCircuit className="h-4 w-4 text-blue-600" />
          <h4 className="text-xs font-mono font-bold tracking-wider uppercase">
            {trimmed.replace(/^###\s*/, '')}
          </h4>
        </div>
      );
      return;
    }

    if (trimmed.startsWith('### UNCERTAINTY')) {
      renderBlocks.push(
        <div key={index} className="flex items-center gap-2 mt-4 mb-2 pb-1 border-b border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <h4 className="text-xs font-mono font-bold tracking-wider uppercase">
            {trimmed.replace(/^###\s*/, '')}
          </h4>
        </div>
      );
      return;
    }

    if (trimmed.startsWith('### DRAFT RESEARCH INTERPRETATION')) {
      renderBlocks.push(
        <div key={index} className="flex items-center gap-2 mt-4 mb-2 pb-1 border-b border-indigo-200 dark:border-indigo-900/60 text-indigo-900 dark:text-indigo-300">
          <Scale className="h-4 w-4 text-indigo-600" />
          <h4 className="text-xs font-mono font-bold tracking-wider uppercase">
            {trimmed.replace(/^###\s*/, '')}
          </h4>
        </div>
      );
      return;
    }

    // Standard Headings
    if (trimmed.startsWith('# ')) {
      renderBlocks.push(
        <h2 key={index} className="text-lg font-serif font-bold text-slate-900 dark:text-slate-100 mt-4 mb-2">
          {formatInline(trimmed.substring(2))}
        </h2>
      );
      return;
    }

    if (trimmed.startsWith('## ')) {
      renderBlocks.push(
        <h3 key={index} className="text-sm font-serif font-bold text-slate-900 dark:text-slate-100 mt-3 mb-1.5 border-b border-slate-100 dark:border-slate-800 pb-1">
          {formatInline(trimmed.substring(3))}
        </h3>
      );
      return;
    }

    if (trimmed.startsWith('### ')) {
      renderBlocks.push(
        <h4 key={index} className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mt-3 mb-1">
          {formatInline(trimmed.substring(4))}
        </h4>
      );
      return;
    }

    // Unordered List
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      renderBlocks.push(
        <div key={index} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 my-1 pl-1">
          <span className="text-emerald-600 dark:text-emerald-400 font-bold select-none leading-relaxed">•</span>
          <div className="flex-1 leading-relaxed">{formatInline(trimmed.substring(2))}</div>
        </div>
      );
      return;
    }

    // Ordered List
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      renderBlocks.push(
        <div key={index} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 my-1 pl-1">
          <span className="font-mono text-[11px] font-bold text-slate-400 select-none">{numMatch[1]}.</span>
          <div className="flex-1 leading-relaxed">{formatInline(numMatch[2])}</div>
        </div>
      );
      return;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      renderBlocks.push(
        <blockquote key={index} className="my-2 border-l-2 border-emerald-600 pl-3 py-1 bg-slate-50 dark:bg-slate-800/40 rounded-r text-xs text-slate-600 dark:text-slate-400 italic">
          {formatInline(trimmed.substring(2))}
        </blockquote>
      );
      return;
    }

    // Horizontal Rule
    if (trimmed === '---' || trimmed === '***') {
      renderBlocks.push(<hr key={index} className="my-3 border-slate-200 dark:border-slate-800" />);
      return;
    }

    // Empty line
    if (!trimmed) {
      renderBlocks.push(<div key={index} className="h-1.5" />);
      return;
    }

    // Normal Paragraph
    renderBlocks.push(
      <p key={index} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
        {formatInline(trimmed)}
      </p>
    );
  });

  if (inTable) {
    const renderedTable = flushTable(`table-end`);
    if (renderedTable) renderBlocks.push(renderedTable);
  }

  return <div className="space-y-1">{renderBlocks}</div>;
};
