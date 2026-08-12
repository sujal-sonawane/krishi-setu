export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
    // Include cookies for session authentication
    // Note: since this is primarily same-origin, we can omit credentials in some configs, 
    // but good practice for API is to include them if CORS requires it.
    // However, fetch on same origin includes cookies automatically.
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  const response = await fetch(`/api${endpoint}`, finalOptions);
  
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error?.message || 'Something went wrong');
  }

  return data.data;
};
