'use client';

import { useState, useMemo, useCallback } from 'react';
import { ToolLayout, JsonLd } from '@/components';
import {
  Button,
  Textarea,
  CopyButton,
  StatCard,
  DataSourceNote,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeaderCell,
  TableCell,
} from '@/components/ui';
import { generateToolJsonLd, generateBreadcrumbJsonLd } from '@/lib/seo';
import { countTokens, formatTokenSummary, formatContextWindow } from '@/lib/tools';
import { formatVerifiedDate } from '@/lib/llm-models';
import {
  toolInfo,
  relatedTools,
  features,
  howToSteps,
  examples,
  explanation,
  faqItems,
} from './content';

function TokenCounterUI() {
  const [input, setInput] = useState('');

  const result = useMemo(() => countTokens(input), [input]);
  const summary = useMemo(() => {
    if (!input.trim()) return '';
    return formatTokenSummary(result);
  }, [input, result]);

  const clearAll = useCallback(() => setInput(''), []);

  const loadSample = useCallback(() => {
    setInput(
      "You are a helpful assistant that answers questions about software development. Always provide code examples when relevant and explain your reasoning step by step.\n\nUser: How do I implement a binary search in TypeScript?\n\nAssistant: Here's a binary search implementation in TypeScript:\n\nfunction binarySearch(arr: number[], target: number): number {\n  let left = 0;\n  let right = arr.length - 1;\n\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n\n  return -1;\n}"
    );
  }, []);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" onClick={loadSample}>
          Load Sample
        </Button>
        <Button variant="ghost" onClick={clearAll}>
          Clear
        </Button>
      </div>

      {/* Input */}
      <Textarea
        label="Your Text"
        placeholder="Paste or type your text to estimate token counts..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="min-h-[200px]"
      />

      {/* Quick Stats */}
      <div>
        <h3 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Text Stats</h3>
        <div className="grid grid-cols-3 gap-2">
          <StatCard label="Characters" value={result.characters.toLocaleString()} />
          <StatCard label="Words" value={result.words.toLocaleString()} />
          <StatCard label="Lines" value={result.lines.toLocaleString()} />
        </div>
      </div>

      {/* Token Estimates Table */}
      {result.characters > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Token Estimates
            </h3>
            <CopyButton text={summary} label="Copy Summary" size="sm" disabled={!summary} />
          </div>
          <DataSourceNote verifiedAt={formatVerifiedDate()} className="mb-2">
            Estimates based on average character-to-token ratios per model family. Actual counts may
            vary.
          </DataSourceNote>
          <Table>
            <TableHead>
              <TableHeaderCell>Model</TableHeaderCell>
              <TableHeaderCell hideBelow="sm">Provider</TableHeaderCell>
              <TableHeaderCell align="right">Tokens</TableHeaderCell>
              <TableHeaderCell align="right" hideBelow="sm">
                Context
              </TableHeaderCell>
              <TableHeaderCell align="right">% Used</TableHeaderCell>
            </TableHead>
            <TableBody>
              {result.estimates.map((est) => (
                <TableRow key={est.model.id}>
                  <TableCell tone="strong" className="font-medium">
                    {est.model.name}
                  </TableCell>
                  <TableCell hideBelow="sm" tone="muted">
                    {est.model.provider}
                  </TableCell>
                  <TableCell align="right" mono tone="strong">
                    ~{est.tokens.toLocaleString()}
                  </TableCell>
                  <TableCell align="right" hideBelow="sm" tone="muted">
                    {formatContextWindow(est.model.contextWindow)}
                  </TableCell>
                  <TableCell align="right" tone="muted">
                    {est.percentOfContext}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export function TokenCounterTool() {
  return (
    <>
      <JsonLd
        data={[
          generateToolJsonLd(toolInfo),
          generateBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Tools', path: '/tools' },
            { name: toolInfo.name, path: `/tools/${toolInfo.slug}` },
          ]),
        ]}
      />
      <ToolLayout
        title={toolInfo.name}
        description={toolInfo.description}
        slug={toolInfo.slug}
        toolUI={<TokenCounterUI />}
        content={{
          features,
          howToSteps,
          examples,
          explanation,
          faqItems,
        }}
        relatedTools={relatedTools}
      />
    </>
  );
}
