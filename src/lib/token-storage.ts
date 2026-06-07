// Lưu/đọc token ở localStorage (client-side).
const ACCESS_KEY = 'wl_access_token';
const REFRESH_KEY = 'wl_refresh_token';

export const tokenStorage = {
  getAccess: () =>
    typeof window === 'undefined' ? null : localStorage.getItem(ACCESS_KEY),
  getRefresh: () =>
    typeof window === 'undefined' ? null : localStorage.getItem(REFRESH_KEY),
  set: (accessToken: string, refreshToken: string) => {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};
