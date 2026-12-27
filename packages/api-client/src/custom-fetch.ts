type ClientConfig = {
  baseUrl: string;
  credentials?: RequestCredentials;
};

let config: Required<ClientConfig> = {
  baseUrl: '',
  credentials: 'include',
};

export function configureClient(next: ClientConfig): void {
  config = { ...config, ...next };
}

export async function customFetch<T>(
  url: string,
  options: RequestInit,
): Promise<T> {
  const response = await fetch(`${config.baseUrl}${url}`, {
    ...options,
    credentials: config.credentials,
  });

  if (!response.ok) {
    throw { statusCode: response.status };
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
