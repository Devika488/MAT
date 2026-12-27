const TOKEN_KEY = 'mat_admin_token';

export const getAdminToken = (): string | null => sessionStorage.getItem(TOKEN_KEY);

export const logout = () => sessionStorage.removeItem(TOKEN_KEY);

export const authHeaders = (): Record<string, string> => {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const login = async (password: string) => {
  const baseUrl = import.meta.env.VITE_API_URL || '';
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Login failed');
  sessionStorage.setItem(TOKEN_KEY, data.token);
};
