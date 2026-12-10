import { LLM_MODELS, BATCH_DISCOUNT } from '../llm-models';
import type { LlmModel } from '../llm-models';

export interface CostInputs {
  inputTokens: number;
  outputTokens: number;
  requestsPerDay: number;
  /** Share of input tokens served from the prompt cache, 0-100. */
  cacheHitPercent: number;
  useBatch: boolean;
}

export interface ModelCost {
  model: LlmModel;
  perRequest: number;
  perDay: number;
  perMonth: number;
  longContextApplied: boolean;
  batchApplied: boolean;
  exceedsContext: boolean;
}

export const DAYS_PER_MONTH = 30;

export interface CostPreset {
  id: string;
  label: string;
  inputs: CostInputs;
}

export const COST_PRESETS: CostPreset[] = [
  {
    id: 'chatbot',
    label: 'Chatbot',
    inputs: {
      inputTokens: 2_000,
      outputTokens: 500,
      requestsPerDay: 1_000,
      cacheHitPercent: 50,
      useBatch: false,
    },
  },
  {
    id: 'rag',
    label: 'RAG search',
    inputs: {
      inputTokens: 20_000,
      outputTokens: 800,
      requestsPerDay: 5_000,
      cacheHitPercent: 20,
      useBatch: false,
    },
  },
  {
    id: 'agent',
    label: 'Coding agent',
    inputs: {
      inputTokens: 150_000,
      outputTokens: 8_000,
      requestsPerDay: 200,
      cacheHitPercent: 80,
      useBatch: false,
    },
  },
  {
    id: 'batch',
    label: 'Bulk summaries',
    inputs: {
      inputTokens: 5_000,
      outputTokens: 300,
      requestsPerDay: 50_000,
      cacheHitPercent: 0,
      useBatch: true,
    },
  },
];

function nonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function calculateModelCost(model: LlmModel, inputs: CostInputs): ModelCost {
  const inputTokens = nonNegative(inputs.inputTokens);
  const outputTokens = nonNegative(inputs.outputTokens);
  const requestsPerDay = nonNegative(inputs.requestsPerDay);
  const cacheShare = Math.min(100, nonNegative(inputs.cacheHitPercent)) / 100;

  const { longContext } = model.pricing;
  const longContextApplied = !!longContext && inputTokens > longContext.aboveTokens;
  const rates = longContextApplied && longContext ? longContext : model.pricing;

  const cachedTokens = inputTokens * cacheShare;
  const uncachedTokens = inputTokens - cachedTokens;

  let perRequest =
    (uncachedTokens * rates.input +
      cachedTokens * rates.cachedInput +
      outputTokens * rates.output) /
    1_000_000;

  const discount = inputs.useBatch ? BATCH_DISCOUNT[model.provider] : undefined;
  if (discount !== undefined) perRequest *= 1 - discount;

  const perDay = perRequest * requestsPerDay;

  return {
    model,
    perRequest,
    perDay,
    perMonth: perDay * DAYS_PER_MONTH,
    longContextApplied,
    batchApplied: discount !== undefined,
    exceedsContext: inputTokens + outputTokens > model.contextWindow,
  };
}

export function calculateCosts(inputs: CostInputs, models: LlmModel[] = LLM_MODELS): ModelCost[] {
  return models
    .map((model) => calculateModelCost(model, inputs))
    .sort((a, b) => {
      if (a.exceedsContext !== b.exceedsContext) return a.exceedsContext ? 1 : -1;
      return a.perMonth - b.perMonth;
    });
}

export function formatUsd(value: number): string {
  if (value === 0) return '$0';
  if (value < 0.01) return `$${value.toFixed(4)}`;
  if (value < 1) return `$${value.toFixed(3)}`;
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value < 1000 ? 2 : 0,
  });
}

export function formatCostSummary(inputs: CostInputs, costs: ModelCost[]): string {
  const header = [
    `Input: ${inputs.inputTokens.toLocaleString()} tokens | Output: ${inputs.outputTokens.toLocaleString()} tokens`,
    `Requests/day: ${inputs.requestsPerDay.toLocaleString()} | Cache hits: ${inputs.cacheHitPercent}% | Batch: ${inputs.useBatch ? 'yes' : 'no'}`,
    '',
    'Model, Provider, Per request, Per day, Per month',
  ];
  const rows = costs
    .filter((c) => !c.exceedsContext)
    .map(
      (c) =>
        `${c.model.name}, ${c.model.provider}, ${formatUsd(c.perRequest)}, ${formatUsd(c.perDay)}, ${formatUsd(c.perMonth)}`
    );
  return [...header, ...rows].join('\n');
}
