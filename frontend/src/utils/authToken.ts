// Centralized auth token management to avoid localStorage duplication across services

export const getStoredAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;

  const storedTokens = localStorage.getItem('authTokens');
  if (storedTokens) {
    try {
      const parsed = JSON.parse(storedTokens);
      if (parsed?.accessToken) return parsed.accessToken;
    } catch {
      // ignore
    }
  }

  return localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('accessToken');
};

export const getAuthHeaders = (contentType = 'application/json'): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': contentType,
  };

  if (typeof window !== 'undefined') {
    const token = getStoredAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

export const setAuthTokens = (tokens: any) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('authTokens', JSON.stringify(tokens));
  } catch (error) {
    console.error('Failed to store auth tokens:', error);
  }
};

export const clearAuthTokens = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('authTokens');
    localStorage.removeItem('authUser');
    localStorage.removeItem('authToken');
    localStorage.removeItem('token');
    localStorage.removeItem('accessToken');
  } catch (error) {
    console.error('Failed to clear auth tokens:', error);
  }
};
