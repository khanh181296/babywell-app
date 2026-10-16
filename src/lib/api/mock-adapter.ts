import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

/**
 * In-memory backend used when USE_MOCK_API=true. The app has no server yet;
 * add endpoints here with the same contract as the real API when one exists.
 */
const respond = (config: InternalAxiosRequestConfig, status: number, data: unknown) => {
  const response: AxiosResponse = { data, status, statusText: String(status), headers: {}, config }
  return status < 400
    ? Promise.resolve(response)
    : Promise.reject(
        Object.assign(new Error(`Request failed with status ${status}`), {
          config,
          response,
          isAxiosError: true,
        }),
      )
}

export const mockAdapter: AxiosAdapter = (config) =>
  respond(config, 404, { message: `No mock for ${config.method?.toUpperCase()} ${config.url}` })
