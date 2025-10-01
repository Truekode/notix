export type THttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface IHttpRequestOptions<TBody = unknown> {
  method?: THttpMethod
  headers?: Record<string, string>
  body?: TBody
  signal?: AbortSignal
  query?: Record<string, string | number | boolean | undefined>
}
