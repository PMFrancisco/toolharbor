import { LLM_MODELS } from '../llm-models';
import type { LlmModel } from '../llm-models';

export type ModelTokenInfo = LlmModel;

export interface TokenEstimate {
  model: ModelTokenInfo;
  tokens: number;
  percentOfContext: string;
}

export interface TokenCountResult {
  characters: number;
  words: number;
  lines: number;
  estimates: TokenEstimate[];
}

export const AI_MODELS: ModelTokenInfo[] = LLM_MODELS;

function estimateTokens(text: string, charsPerToken: number): number {
  if (!text.trim()) return 0;
  return Math.ceil(text.length / charsPerToken);
}

export function formatContextWindow(tokens: number): string {
  if (tokens >= 1000000) return `${parseFloat((tokens / 1000000).toFixed(2))}M`;
  return `${(tokens / 1000).toFixed(0)}K`;
}

export function countTokens(input: string): TokenCountResult {
  if (!input.trim()) {
    return {
      characters: 0,
      words: 0,
      lines: 0,
      estimates: AI_MODELS.map((model) => ({
        model,
        tokens: 0,
        percentOfContext: '0',
      })),
    };
  }

  const characters = input.length;
  const words = input.trim().split(/\s+/).filter(Boolean).length;
  const lines = input.split('\n').length;

  const estimates = AI_MODELS.map((model) => {
    const tokens = estimateTokens(input, model.charsPerToken);
    const percentOfContext = ((tokens / model.contextWindow) * 100).toFixed(2);
    return { model, tokens, percentOfContext };
  });

  return { characters, words, lines, estimates };
}

export function formatTokenSummary(result: TokenCountResult): string {
  const lines = [
    `Characters: ${result.characters.toLocaleString()}`,
    `Words: ${result.words.toLocaleString()}`,
    `Lines: ${result.lines.toLocaleString()}`,
    '',
    'Token Estimates:',
    ...result.estimates.map(
      (e) =>
        `  ${e.model.name}: ~${e.tokens.toLocaleString()} tokens (${e.percentOfContext}% of ${formatContextWindow(e.model.contextWindow)})`
    ),
  ];
  return lines.join('\n');
}
