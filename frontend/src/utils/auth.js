export function getStoredUser() {
  const email = localStorage.getItem("email");
  const role = localStorage.getItem("role");

  if (!email || !role) {
    return null;
  }

  return {
    email,
    role,
  };
}

export function clearStoredUser() {
  localStorage.removeItem("email");
  localStorage.removeItem("role");
}