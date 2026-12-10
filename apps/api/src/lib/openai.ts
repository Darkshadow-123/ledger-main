import OpenAI, { APIConnectionTimeoutError } from 'openai'
import { env } from '../config/env'
import { AppError } from './AppError'
import { getProviderModel, getProviderForModel } from './pricing'

const REQUEST_TIMEOUT_MS = 30000
const MAX_RETRIES = 1

const providerConfig = {
  openai: {
    apiKey: env.OPENAI_API_KEY,
    baseURL: undefined,
  },
  groq: {
    apiKey: env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  },
  gemini: {
    apiKey: env.GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  },
} as const

export type Message = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface OpenAIResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export async function callOpenAI(
  model: string,
  messages: Message[],
  requestId?: string
): Promise<OpenAIResponse> {
  let provider: 'openai' | 'groq' | 'gemini' | undefined
  let providerModelId: string | undefined
  let lastRawErrorBody: string | undefined

  const loggingFetch: typeof fetch = async (input, init) => {
    const response = await fetch(input, init)
    if (!response.ok) {
      try {
        lastRawErrorBody = await response.clone().text()
      } catch {
        // Ignore clone/read errors so SDK error handling proceeds normally
      }
    }
    return response
  }

  try {
    provider = getProviderForModel(model as any)
    providerModelId = getProviderModel(model as any)
    const config = providerConfig[provider]

    if (!config.apiKey) {
      throw new AppError(
        `${provider.toUpperCase()} API key is not configured`,
        503,
        'AI_PROVIDER_NOT_CONFIGURED'
      )
    }

    const client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
      timeout: REQUEST_TIMEOUT_MS,
      maxRetries: MAX_RETRIES,
      fetch: loggingFetch,
    })

    const response = await client.chat.completions.create(
      {
        model: providerModelId,
        messages,
        ...(provider === 'gemini' ? { reasoning_effort: 'low' as const } : {}),
      },
      {
        headers: requestId
          ? { 'x-request-id': requestId }
          : undefined,
      }
    )

    const choice = response.choices?.[0]
    if (!choice?.message?.content) {
      throw new AppError(
        'Empty response from AI provider',
        500,
        'AI_EMPTY_RESPONSE'
      )
    }

    const usage = response.usage
    if (!usage) {
      throw new AppError(
        'Missing usage data from AI provider',
        500,
        'AI_MISSING_USAGE'
      )
    }

    return {
      content: choice.message.content,
      usage: {
        promptTokens: usage.prompt_tokens,
        completionTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
      },
    }
  } catch (error: any) {
    console.error('[AI Provider Error]', {
      model,
      provider,
      providerModelId,
      status: error?.status,
      message: error?.message,
      response: error?.response?.data,
      rawBody: lastRawErrorBody,
      cause: error,
    })

    if (error instanceof AppError) throw error

    if (error instanceof APIConnectionTimeoutError) {
      throw new AppError('AI provider request timed out', 504, 'AI_TIMEOUT')
    }
    if (error?.status === 429) {
      throw new AppError('AI provider rate limit exceeded', 429, 'AI_RATE_LIMIT')
    }
    if (error?.status === 401) {
      throw new AppError('Invalid AI provider API key', 401, 'AI_INVALID_KEY')
    }
    if (error?.status === 400) {
      throw new AppError('Invalid AI provider request', 400, 'AI_BAD_REQUEST')
    }
    if (error?.status === 502 || error?.status === 503 || error?.status === 504) {
      throw new AppError('AI provider is temporarily unavailable, please retry', 503, 'AI_UNAVAILABLE')
    }

    throw new AppError(
      `AI provider request failed: ${error?.message || 'unknown error'}`,
      500,
      'AI_ERROR'
    )
  }
}