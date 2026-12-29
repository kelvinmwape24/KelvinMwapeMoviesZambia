export type UserResponse = {
  id: string;
  displayName: string;
  username: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  roles: string[];
};

const TOKEN_KEY = "km_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function login(usernameOrEmail: string, password: string): Promise<string> {
  const res = await fetch("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usernameOrEmail, password }),
  });
  if (!res.ok) throw new Error("Login failed — check username/email and password");
  const data = await res.json();
  const token = data.accessToken as string;
  setToken(token);
  return token;
}

export async function fetchMe(): Promise<UserResponse> {
  const token = getToken();
  const res = await fetch("/api/v1/users/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    clearToken();
    throw new Error("Session expired — please login again");
  }
  if (!res.ok) throw new Error("Failed to load profile");
  return res.json();
}
