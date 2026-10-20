import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import Login from "./Login";
import { getAuthToken, getStoredUser } from "../utils/auth";
import { fakeToken, jsonResponse, mockFetch, renderAt } from "../test/utils";

function fillCredentials(email = "student@example.com", password = "Password123") {
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: password } });
}

describe("Login page", () => {
  it("stores the token from a successful login and redirects", async () => {
    const token = fakeToken();

    const fetchMock = mockFetch([
      [
        "POST /login",
        () =>
          jsonResponse({
            message: "Login successful",
            token,
            user: { id: "1", email: "student@example.com", role: "student" },
            email: "student@example.com",
            role: "student",
          }),
      ],
    ]);

    renderAt("/login", <Login />);
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: /login as student/i }));

    expect(await screen.findByText("Home page")).toBeTruthy();

    const [, options] = fetchMock.mock.calls[0];
    expect(JSON.parse(options.body)).toEqual({
      email: "student@example.com",
      password: "Password123",
      role: "student",
    });

    expect(getAuthToken()).toBe(token);
    expect(getStoredUser()).toEqual({ email: "student@example.com", role: "student" });
  });

  it("sends business logins to the offer page", async () => {
    mockFetch([
      [
        "POST /login",
        () =>
          jsonResponse({
            token: fakeToken(),
            user: { id: "2", email: "shop@example.com", role: "business" },
            email: "shop@example.com",
            role: "business",
          }),
      ],
    ]);

    renderAt("/login", <Login />);
    fillCredentials("shop@example.com");
    fireEvent.click(screen.getByRole("button", { name: /login as business/i }));

    expect(await screen.findByText("Submit offer page")).toBeTruthy();
  });

  it("shows the server's error and stays logged out when login fails", async () => {
    mockFetch([
      [
        "POST /login",
        () => jsonResponse({ message: "Invalid email, password, or account type." }, 401),
      ],
    ]);

    renderAt("/login", <Login />);
    fillCredentials("student@example.com", "wrong-password1");
    fireEvent.click(screen.getByRole("button", { name: /login as student/i }));

    expect(
      await screen.findByText("Invalid email, password, or account type.")
    ).toBeTruthy();
    expect(getStoredUser()).toBeNull();
  });

  it("does not call the API when fields are empty", async () => {
    const fetchMock = mockFetch([]);

    renderAt("/login", <Login />);
    fireEvent.click(screen.getByRole("button", { name: /login as student/i }));

    await waitFor(() =>
      expect(screen.getByText("Please enter your email and password.")).toBeTruthy()
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
