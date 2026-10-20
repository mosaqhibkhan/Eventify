// The login token lives in sessionStorage: it is sent as a Bearer token,
// expires after JWT_EXPIRES_IN (2h by default) and is discarded when the tab
// closes. The backend verifies every token; nothing stored here is trusted
// as proof of identity.
const SESSION_KEY = "eventify-session";

export const AUTH_CHANGE_EVENT = "eventify-auth-change";

function storage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

// Earlier versions kept the email and role in localStorage. They were never
// verified by the server, so remove them.
function clearLegacyKeys() {
  try {
    window.localStorage.removeItem("email");
    window.localStorage.removeItem("role");
  } catch {
    // Storage unavailable (private mode, blocked cookies)
  }
}

// Reads the expiry from the token payload. This is only used to hide an expired
// session in the UI; the server performs the real signature and expiry check.
function tokenExpiry(token) {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function readSession() {
  try {
    const raw = storage()?.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeSession({ token, user }) {
  clearLegacyKeys();
  storage()?.setItem(
    SESSION_KEY,
    JSON.stringify({ token, email: user.email, role: user.role })
  );
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getStoredUser() {
  clearLegacyKeys();

  const session = readSession();

  if (!session?.token || !session.email || !session.role) {
    return null;
  }

  const expiresAt = tokenExpiry(session.token);

  if (!expiresAt || expiresAt <= Date.now()) {
    storage()?.removeItem(SESSION_KEY);
    return null;
  }

  return {
    email: session.email,
    role: session.role,
  };
}

export function getAuthToken() {
  return getStoredUser() ? readSession().token : null;
}

export function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function clearStoredUser() {
  clearLegacyKeys();
  storage()?.removeItem(SESSION_KEY);
}

// Call when the API answers 401: the token was rejected, so log out locally.
export function handleUnauthorized() {
  clearStoredUser();
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}
