const TOKEN_KEY = 'vk_portfolio_owner_token';

export const getOwnerToken = () => sessionStorage.getItem(TOKEN_KEY) || '';

export const setOwnerToken = (token: string) =>
  sessionStorage.setItem(TOKEN_KEY, token);

export const clearOwnerToken = () => sessionStorage.removeItem(TOKEN_KEY);

export const ownerAuthHeaders = (): Record<string, string> => {
  const token = getOwnerToken();
  return token ? {Authorization: `Bearer ${token}`} : {};
};

export const readApiError = async (res: Response, fallback: string) => {
  try {
    const data = (await res.json()) as {error?: string};
    return data.error || fallback;
  } catch {
    return fallback;
  }
};
