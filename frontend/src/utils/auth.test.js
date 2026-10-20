import { describe, expect, it, vi } from "vitest";

import {
  AUTH_CHANGE_EVENT,
  authHeaders,
  clearStoredUser,
  getAuthToken,
  getStoredUser,
  handleUnauthorized,
  storeSession,
} from "./auth";
import { fakeToken } from "../test/utils";

const user = { email: "student@example.com", role: "student" };

describe("auth session storage", () => {
  it("stores the session in sessionStorage and exposes the user and token", () => {
    const token = fakeToken();

    storeSession({ token, user });

    expect(getStoredUser()).toEqual(user);
    expect(getAuthToken()).toBe(token);
    expect(authHeaders()).toEqual({ Authorization: `Bearer ${token}` });
    expect(window.localStorage.getItem("eventify-session")).toBeNull();
  });

  it("notifies listeners such as the Navbar", () => {
    const listener = vi.fn();
    window.addEventListener(AUTH_CHANGE_EVENT, listener);

    storeSession({ token: fakeToken(), user });
    handleUnauthorized();

    window.removeEventListener(AUTH_CHANGE_EVENT, listener);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("treats an expired token as logged out and removes it", () => {
    storeSession({ token: fakeToken({ expiresInSeconds: -10 }), user });

    expect(getStoredUser()).toBeNull();
    expect(authHeaders()).toEqual({});
    expect(window.sessionStorage.getItem("eventify-session")).toBeNull();
  });

  it("treats a malformed token as logged out", () => {
    window.sessionStorage.setItem(
      "eventify-session",
      JSON.stringify({ token: "not-a-jwt", ...user })
    );

    expect(getStoredUser()).toBeNull();
  });

  it("ignores and removes the old unverified localStorage keys", () => {
    window.localStorage.setItem("email", "someone@example.com");
    window.localStorage.setItem("role", "business");

    expect(getStoredUser()).toBeNull();
    expect(window.localStorage.getItem("email")).toBeNull();
    expect(window.localStorage.getItem("role")).toBeNull();
  });

  it("logs out on clearStoredUser and on a 401", () => {
    storeSession({ token: fakeToken(), user });
    clearStoredUser();
    expect(getStoredUser()).toBeNull();

    storeSession({ token: fakeToken(), user });
    handleUnauthorized();
    expect(getStoredUser()).toBeNull();
  });
});
