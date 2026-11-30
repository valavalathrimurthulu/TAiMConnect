
const USER_KEY = 'user';
const TOKEN_KEY = 'token';

// Get logged-in user from localStorage
export function getCurrentUser() {
  const user = localStorage.getItem(USER_KEY);

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch (error) {
    console.error('Unable to read logged-in user:', error);
    clearCurrentUser();
    return null;
  }
}

// Get JWT token
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Save logged-in user and token
export function saveCurrentUser(user, token) {
  if (!user || !token) {
    throw new Error('User details and token are required');
  }

  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);
}

// Check authentication
export function isAuthenticated() {
  return Boolean(getCurrentUser() && getToken());
}

// Check user role
export function hasRole(role) {
  const user = getCurrentUser();

  return user?.role?.toLowerCase() === role.toLowerCase();
}

// Clear login details during logout
export function clearCurrentUser() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
