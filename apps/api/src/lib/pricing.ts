import Decimal from 'decimal.js'
import { AppError } from './AppError'

const TOKENS_PER_UNIT = 1000

const MODEL_PRICING = {
  'gpt-4o-mini': {
    provider: 'openai' as const,
    providerModelId: 'gpt-4o-mini',
    inputPer1kTokens: '0.00000015',
    outputPer1kTokens: '0.0000006',
  },
  'gpt-4o': {
    provider: 'openai' as const,
    providerModelId: 'gpt-4o',
    inputPer1kTokens: '0.000005',
    outputPer1kTokens: '0.000015',
  },
  'gpt-3.5-turbo': {
    provider: 'openai' as const,
    providerModelId: 'gpt-3.5-turbo',
    inputPer1kTokens: '0.0000005',
    outputPer1kTokens: '0.0000015',
  },

  'gpt-oss-20b': {
    provider: 'groq' as const,
    providerModelId: 'openai/gpt-oss-20b',
    inputPer1kTokens: '0.00017',
    outputPer1kTokens: '0.00036',
  },
  'gpt-oss-120b': {
    provider: 'groq' as const,
    providerModelId: 'openai/gpt-oss-120b',
    inputPer1kTokens: '0.00033',
    outputPer1kTokens: '0.00071',
  },
  'qwen3.8-27b': {
    provider: 'groq' as const,
    providerModelId: 'qwen/qwen3.8-27b',
    inputPer1kTokens: '0.0008',
    outputPer1kTokens: '0.004',
  },
  'allam-2-7b': {
    provider: 'groq' as const,
    providerModelId: 'allam-2-7b',
    inputPer1kTokens: '0.00005',
    outputPer1kTokens: '0.0001',
  },
  'gemini-3.5-flash-lite': {
    provider: 'gemini' as const,
    providerModelId: 'gemini-3.5-flash-lite',
    inputPer1kTokens: '0.0003',
    outputPer1kTokens: '0.0025',
  },
  'gemini-3.1-flash-lite': {
    provider: 'gemini' as const,
    providerModelId: 'gemini-3.1-flash-lite',
    inputPer1kTokens: '0.00025',
    outputPer1kTokens: '0.0015',
  },
  'gemini-4-hydrogen': {
    provider: 'gemini' as const,
    providerModelId: 'gemini-4-hydrogen',
    inputPer1kTokens: '0.0015',
    outputPer1kTokens: '0.0075',
  },
} as const

type SupportedModel = keyof typeof MODEL_PRICING

export function calculateCost(
  model: SupportedModel,
  promptTokens: number,
  completionTokens: number
): Decimal {
  if (!Number.isFinite(promptTokens) || promptTokens < 0) {
    throw new AppError('Invalid prompt token count', 400, 'INVALID_PROMPT_TOKENS')
  }
  if (!Number.isFinite(completionTokens) || completionTokens < 0) {
    throw new AppError('Invalid completion token count', 400, 'INVALID_COMPLETION_TOKENS')
  }

  const pricing = MODEL_PRICING[model]
  if (!pricing) {
    throw new AppError(`Model '${model}' is not supported`, 400, 'UNSUPPORTED_MODEL')
  }

  const inputCost = new Decimal(promptTokens)
    .div(TOKENS_PER_UNIT)
    .mul(new Decimal(pricing.inputPer1kTokens))

  const outputCost = new Decimal(completionTokens)
    .div(TOKENS_PER_UNIT)
    .mul(new Decimal(pricing.outputPer1kTokens))

  return inputCost.plus(outputCost)
}

export function getSupportedModels(): SupportedModel[] {
  return Object.keys(MODEL_PRICING) as SupportedModel[]
}

export function getProviderModel(model: SupportedModel): string {
  const pricing = MODEL_PRICING[model]
  if (!pricing) {
    throw new AppError(`Model '${model}' is not supported`, 400, 'UNSUPPORTED_MODEL')
  }
  return pricing.providerModelId
}

  export function getProviderForModel(model: SupportedModel): 'openai' | 'groq' | 'gemini' {
    const pricing = MODEL_PRICING[model]
    if (!pricing) {
      throw new AppError(`Model '${model}' is not supported`, 400, 'UNSUPPORTED_MODEL')
    }
    return pricing.provider
  }