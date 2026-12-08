const BASE_URL = import.meta.env.VITE_API_URL || 'https://openlibrary.org'

export class HttpClient {
  static async get<T>(endpoint: string, params?: Record<string, string | number | undefined>): Promise<T> {
    const url = new URL(`${BASE_URL}${endpoint}`)

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          url.searchParams.append(key, String(value))
        }
      })
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Помилка мережі (${response.status}): не вдалося отримати дані`)
    }

    return response.json() as Promise<T>
  }
}