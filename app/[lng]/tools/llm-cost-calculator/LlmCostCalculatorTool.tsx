'use client';

import { useState, useMemo, useCallback } from 'react';
import { ToolLayout, JsonLd } from '@/components';
import { Button, Input, Checkbox, Slider, CopyButton, StatCard, Badge } from '@/components/ui';
import { generateToolJsonLd, generateBreadcrumbJsonLd } from '@/lib/seo';
import {
  calculateCosts,
  formatCostSummary,
  formatUsd,
  COST_PRESETS,
  type CostInputs,
} from '@/lib/tools/llm-cost';
import { formatVerifiedDate, MODEL_SOURCES, LLM_PROVIDERS } from '@/lib/llm-models';
import { cn } from '@/lib/utils';
import {
  toolInfo,
  relatedTools,
  features,
  howToSteps,
  examples,
  explanation,
  faqItems,
} from './content';

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <Input
        id={id}
        type="number"
        min={0}
        inputMode="numeric"
        value={Number.isFinite(value) ? value : ''}
        onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      />
    </div>
  );
}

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
        <NumberField
          id="input-tokens"
          label="Input tokens per request"
          value={inputs.inputTokens}
          onChange={(v) => update('inputTokens', v)}
        />
        <NumberField
          id="output-tokens"
          label="Output tokens per request"
          value={inputs.outputTokens}
          onChange={(v) => update('outputTokens', v)}
        />
        <NumberField
          id="requests-per-day"
          label="Requests per day"
          value={inputs.requestsPerDay}
          onChange={(v) => update('requestsPerDay', v)}
        />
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
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                <th className="px-3 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400">
                  Model
                </th>
                <th className="hidden px-3 py-2 text-right font-medium text-zinc-600 md:table-cell dark:text-zinc-400">
                  In / Out per 1M
                </th>
                <th className="hidden px-3 py-2 text-right font-medium text-zinc-600 sm:table-cell dark:text-zinc-400">
                  Per request
                </th>
                <th className="hidden px-3 py-2 text-right font-medium text-zinc-600 sm:table-cell dark:text-zinc-400">
                  Per day
                </th>
                <th className="px-3 py-2 text-right font-medium text-zinc-600 dark:text-zinc-400">
                  Per month
                </th>
              </tr>
            </thead>
            <tbody>
              {costs.map((c, i) => (
                <tr
                  key={c.model.id}
                  className={cn(
                    i < costs.length - 1 && 'border-b border-zinc-100 dark:border-zinc-800/50',
                    c.exceedsContext && 'opacity-50'
                  )}
                >
                  <td className="px-3 py-2">
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">
                      {c.model.name}
                    </div>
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
                  </td>
                  <td className="hidden px-3 py-2 text-right font-mono text-zinc-500 md:table-cell dark:text-zinc-400">
                    ${c.model.pricing.input} / ${c.model.pricing.output}
                  </td>
                  <td className="hidden px-3 py-2 text-right font-mono text-zinc-700 sm:table-cell dark:text-zinc-300">
                    {formatUsd(c.perRequest)}
                  </td>
                  <td className="hidden px-3 py-2 text-right font-mono text-zinc-700 sm:table-cell dark:text-zinc-300">
                    {formatUsd(c.perDay)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-medium text-zinc-900 dark:text-zinc-100">
                    {c.exceedsContext ? '—' : formatUsd(c.perMonth)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          Standard API prices in USD, verified {formatVerifiedDate()}. Excludes tax, cache-write
          fees and tool-call fees. Sources:{' '}
          {LLM_PROVIDERS.map((provider, i) => (
            <span key={provider}>
              <a
                href={MODEL_SOURCES[provider]}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                {provider}
              </a>
              {i < LLM_PROVIDERS.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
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
