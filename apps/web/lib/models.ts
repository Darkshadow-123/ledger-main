export type ModelValue =
  | 'gpt-oss-20b'
  | 'gpt-oss-120b'
  | 'qwen3.8-27b'
  | 'allam-2-7b'
  | 'gemini-3.5-flash-lite'
  | 'gemini-3.1-flash-lite'
  | 'gemini-4-hydrogen'
  | 'gpt-4o-mini'
  | 'gpt-4o'
  | 'gpt-3.5-turbo'

export interface ModelItem {
  readonly value: ModelValue
  readonly label: string
  readonly provider: string
  readonly description: string
  readonly free: boolean
  readonly disabled: boolean
}

export const MODELS: readonly ModelItem[] = [
  {
    value: 'gpt-oss-20b',
    label: 'GPT OSS 20B',
    provider: 'Groq',
    description: 'Fastest',
    free: true,
    disabled: false,
  },
  {
    value: 'gpt-oss-120b',
    label: 'GPT OSS 120B',
    provider: 'Groq',
    description: 'Best quality',
    free: true,
    disabled: false,
  },
  {
    value: 'qwen3.8-27b',
    label: 'Qwen 3.8 27B',
    provider: 'Groq',
    description: 'Balanced',
    free: true,
    disabled: false,
  },
  {
    value: 'allam-2-7b',
    label: 'ALLaM 2 7B',
    provider: 'Groq',
    description: 'High daily limit',
    free: true,
    disabled: false,
  },
  {
    value: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    provider: 'Gemini',
    description: 'High volume',
    free: true,
    disabled: false,
  },
  {
    value: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash-Lite',
    provider: 'Gemini',
    description: 'Lightweight',
    free: true,
    disabled: false,
  },
  {
    value: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    provider: 'Gemini',
    description: 'Fast & smart',
    free: true,
    disabled: false,
  },
  {
    value: 'gpt-4o-mini',
    label: 'GPT-4o mini',
    provider: 'OpenAI',
    description: 'Fast & cheap',
    free: false,
    disabled: true,
  },
  {
    value: 'gpt-4o',
    label: 'GPT-4o',
    provider: 'OpenAI',
    description: 'Most capable',
    free: false,
    disabled: true,
  },
  {
    value: 'gpt-3.5-turbo',
    label: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    description: 'Balanced',
    free: false,
    disabled: true,
  },
]

const LEGACY_MODEL_LABELS: Record<string, string> = {
  'llama-3.1-8b': 'Llama 3.1 8B',
  'llama-3.3-70b': 'Llama 3.3 70B',
  'mixtral-8x7b': 'Mixtral 8x7B',
  'gemini-3.6-flash': 'Gemini 3.6 Flash',
  'gemini-3.8-flash': 'Gemini 3.8 Flash',
}

const MODEL_LABEL: Record<string, string> = {
  ...LEGACY_MODEL_LABELS,
  ...Object.fromEntries(MODELS.map(m => [m.value, m.label])),
}

export const getModelLabel = (value: string): string =>
  MODEL_LABEL[value] ?? value