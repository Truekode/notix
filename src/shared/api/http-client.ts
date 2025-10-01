export class NetworkError extends Error {
  readonly name = 'NetworkError'
}

export class AbortRequestError extends Error {
  readonly name = 'AbortRequestError'
}

export class HttpError<TBody = unknown> extends Error {
  readonly name = 'HttpError'
  readonly status: number
  readonly body: TBody | null

  constructor(message: string, status: number, body: TBody | null) {
    super(message)
    this.status = status
    this.body = body
  }
}

import type { IHttpRequestOptions } from './types'

function buildUrl(input: string, query?: IHttpRequestOptions['query']): string {
  if (!query || Object.keys(query).length === 0) return input
  const url = new URL(
    input,
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost',
  )
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue
    url.searchParams.set(key, String(value))
  }
  return url.pathname + (url.search ? url.search : '')
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return null
  try {
    return (await response.json()) as T
  } catch {
    return null
  }
}

async function request<TResponse = unknown, TBody = unknown>(
  input: string,
  options: IHttpRequestOptions<TBody> = {},
): Promise<TResponse> {
  const { method = 'GET', headers, body, signal, query } = options

  const url = buildUrl(input, query)

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers || {}),
  }

  let fetchBody: BodyInit | undefined
  if (body !== undefined && body !== null && method !== 'GET') {
    if (typeof body === 'string' || body instanceof FormData || body instanceof Blob) {
      fetchBody = body as BodyInit
    } else {
      finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json'
      fetchBody = JSON.stringify(body)
    }
  }

  try {
    const res = await fetch(url, {
      method,
      headers: finalHeaders,
      body: fetchBody,
      signal,
    })

    const json = await parseJsonSafe<TResponse>(res)

    if (!res.ok) {
      throw new HttpError<TResponse>(`HTTP ${res.status}`, res.status, json)
    }

    return (json as TResponse) ?? (undefined as unknown as TResponse)
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new AbortRequestError('Request aborted')
    }
    if (err instanceof TypeError) {
      throw new NetworkError(err.message)
    }
    throw err
  }
}

export const httpClient = {
  get: <TResponse>(url: string, options?: Omit<IHttpRequestOptions, 'method' | 'body'>) =>
    request<TResponse>(url, {
      ...options,
      method: 'GET',
    }),
  post: <TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: Omit<IHttpRequestOptions<TBody>, 'method' | 'body'>,
  ) =>
    request<TResponse, TBody>(url, {
      ...options,
      method: 'POST',
      body,
    }),
  put: <TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: Omit<IHttpRequestOptions<TBody>, 'method' | 'body'>,
  ) =>
    request<TResponse, TBody>(url, {
      ...options,
      method: 'PUT',
      body,
    }),
  patch: <TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: Omit<IHttpRequestOptions<TBody>, 'method' | 'body'>,
  ) =>
    request<TResponse, TBody>(url, {
      ...options,
      method: 'PATCH',
      body,
    }),
  delete: <TResponse>(url: string, options?: Omit<IHttpRequestOptions, 'method' | 'body'>) =>
    request<TResponse>(url, {
      ...options,
      method: 'DELETE',
    }),
}

export const isHttpError = (e: unknown): e is HttpError => e instanceof HttpError
export const isAbortError = (e: unknown): e is AbortRequestError => e instanceof AbortRequestError
export const isNetworkError = (e: unknown): e is NetworkError => e instanceof NetworkError
