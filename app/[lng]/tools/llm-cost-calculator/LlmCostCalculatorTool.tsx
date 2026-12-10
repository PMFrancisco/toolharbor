'use client';

import { useState, useMemo, useCallback } from 'react';
import { ToolLayout, JsonLd } from '@/components';
import {
  Button,
  Input,
  Checkbox,
  Slider,
  CopyButton,
  StatCard,
  Badge,
  Field,
  DataSourceNote,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeaderCell,
  TableCell,
} from '@/components/ui';
import { generateToolJsonLd, generateBreadcrumbJsonLd } from '@/lib/seo';
import {
  calculateCosts,
  formatCostSummary,
  formatUsd,
  COST_PRESETS,
  type CostInputs,
} from '@/lib/tools/llm-cost';
import { formatVerifiedDate, LLM_DATA_SOURCES } from '@/lib/llm-models';
import {
  toolInfo,
  relatedTools,
  features,
  howToSteps,
  examples,
  explanation,
  faqItems,
} from './content';

const NUMBER_FIELDS = [
  { key: 'inputTokens', label: 'Input tokens per request' },
  { key: 'outputTokens', label: 'Output tokens per request' },
  { key: 'requestsPerDay', label: 'Requests per day' },
] as const;

function LlmCostCalculatorUI() {
  const [inputs, setInputs] = useState<CostInputs>(COST_PRESETS[0].inputs);

  const update = useCallback(
    <K extends keyof CostInputs>(key: K, value: CostInputs[K]) =>
      setInputs((prev) => ({ ...prev, [key]: value })),
    []
  );

  const costs = useMemo(() => calculateCosts(inputs), [inputs]);
  const summary = useMemo(() => formatCostSummary(inputs, costs), [inputs, costs]);

  const available = costs.filter((c) => !c.exceedsContext);
  const cheapest = available[0];
  const priciest = available[available.length - 1];

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Presets:</span>
        {COST_PRESETS.map((preset) => (
          <Button key={preset.id} variant="ghost" onClick={() => setInputs(preset.inputs)}>
            {preset.label}
          </Button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {NUMBER_FIELDS.map(({ key, label }) => (
          <Field key={key} htmlFor={key} label={label}>
            <Input
              id={key}
              type="number"
              min={0}
              inputMode="numeric"
              value={inputs[key]}
              onChange={(e) => update(key, e.target.value === '' ? 0 : Number(e.target.value))}
            />
          </Field>
        ))}
      </div>

      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
        <Slider
          label="Prompt cache hit rate (%)"
          min={0}
          max={100}
          value={inputs.cacheHitPercent}
          showValue
          onValueChange={(v) => update('cacheHitPercent', v)}
        />
        <Checkbox
          label="Use Batch API (50% off where available)"
          checked={inputs.useBatch}
          onChange={(e) => update('useBatch', e.target.checked)}
        />
      </div>

      {/* Highlights */}
      {cheapest && priciest && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <StatCard
            label={`Cheapest: ${cheapest.model.name}`}
            value={`${formatUsd(cheapest.perMonth)}/mo`}
          />
          <StatCard
            label={`Most expensive: ${priciest.model.name}`}
            value={`${formatUsd(priciest.perMonth)}/mo`}
          />
          <StatCard
            label="Monthly tokens"
            value={(
              (inputs.inputTokens + inputs.outputTokens) *
              inputs.requestsPerDay *
              30
            ).toLocaleString()}
          />
        </div>
      )}

      {/* Results */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Cost by model (30-day month)
          </h3>
          <CopyButton text={summary} label="Copy as CSV" size="sm" />
        </div>
        <Table>
          <TableHead>
            <TableHeaderCell>Model</TableHeaderCell>
            <TableHeaderCell align="right" hideBelow="md">
              In / Out per 1M
            </TableHeaderCell>
            <TableHeaderCell align="right" hideBelow="sm">
              Per request
            </TableHeaderCell>
            <TableHeaderCell align="right" hideBelow="sm">
              Per day
            </TableHeaderCell>
            <TableHeaderCell align="right">Per month</TableHeaderCell>
          </TableHead>
          <TableBody>
            {costs.map((c) => (
              <TableRow key={c.model.id} muted={c.exceedsContext}>
                <TableCell>
                  <div className="font-medium text-zinc-900 dark:text-zinc-100">{c.model.name}</div>
                  <div className="flex flex-wrap items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{c.model.provider}</span>
                    {c.exceedsContext && <Badge variant="error">Exceeds context</Badge>}
                    {c.longContextApplied && <Badge variant="warning">Long-context rate</Badge>}
                    {inputs.useBatch && !c.batchApplied && (
                      <Badge variant="default">No batch discount</Badge>
                    )}
                  </div>
                  {c.model.note && (
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{c.model.note}</div>
                  )}
                </TableCell>
                <TableCell align="right" hideBelow="md" mono tone="muted">
                  ${c.model.pricing.input} / ${c.model.pricing.output}
                </TableCell>
                <TableCell align="right" hideBelow="sm" mono>
                  {formatUsd(c.perRequest)}
                </TableCell>
                <TableCell align="right" hideBelow="sm" mono>
                  {formatUsd(c.perDay)}
                </TableCell>
                <TableCell align="right" mono tone="strong" className="font-medium">
                  {c.exceedsContext ? '—' : formatUsd(c.perMonth)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <DataSourceNote
          verifiedAt={formatVerifiedDate()}
          sources={LLM_DATA_SOURCES}
          className="mt-2"
        >
          Standard API prices in USD. Excludes tax, cache-write fees and tool-call fees.
        </DataSourceNote>
      </div>
    </div>
  );
}

export function LlmCostCalculatorTool() {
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
        toolUI={<LlmCostCalculatorUI />}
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
