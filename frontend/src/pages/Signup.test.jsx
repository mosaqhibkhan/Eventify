import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import Signup from "./Signup";
import { getAuthToken, getStoredUser } from "../utils/auth";
import { fakeToken, jsonResponse, mockFetch, renderAt } from "../test/utils";

function fillForm({
  email = "newstudent@example.com",
  password = "Password123",
  confirm = "Password123",
} = {}) {
  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: password },
  });
  fireEvent.change(screen.getByLabelText(/confirm password/i), {
    target: { value: confirm },
  });
}

describe("Signup page", () => {
  it("registers a student by default, stores the session, and redirects home", async () => {
    const token = fakeToken();

    const fetchMock = mockFetch([
      [
        "POST /signup",
        () =>
          jsonResponse(
            {
              message: "Signup successful",
              token,
              user: { id: "1", email: "newstudent@example.com", role: "student" },
            },
            201
          ),
      ],
    ]);

    renderAt("/signup", <Signup />);
    fillForm({ email: "  newstudent@example.com  " });
    fireEvent.click(screen.getByRole("button", { name: /create student account/i }));

    expect(await screen.findByText("Home page")).toBeTruthy();

    const [, options] = fetchMock.mock.calls[0];
    expect(JSON.parse(options.body)).toEqual({
      email: "newstudent@example.com",
      password: "Password123",
      role: "student",
    });
    expect(getAuthToken()).toBe(token);
    expect(getStoredUser()).toEqual({
      email: "newstudent@example.com",
      role: "student",
    });
  });

  it("allows selecting business role and redirects to submit-offer", async () => {
    const fetchMock = mockFetch([
      [
        "POST /signup",
        () =>
          jsonResponse(
            {
              token: fakeToken(),
              user: { id: "2", email: "cafe@example.com", role: "business" },
            },
            201
          ),
      ],
    ]);

    renderAt("/signup", <Signup />);
    fireEvent.click(screen.getByRole("button", { name: /business/i }));
    fillForm({ email: "cafe@example.com" });
    fireEvent.click(screen.getByRole("button", { name: /create business account/i }));

    expect(await screen.findByText("Submit offer page")).toBeTruthy();

    const [, options] = fetchMock.mock.calls[0];
    expect(JSON.parse(options.body).role).toBe("business");
  });

  it("validates empty fields and mismatched passwords without calling the API", async () => {
    const fetchMock = mockFetch([]);

    renderAt("/signup", <Signup />);
    const submitBtn = screen.getByRole("button", { name: /create student account/i });
    fireEvent.submit(submitBtn.closest("form"));

    await waitFor(() =>
      expect(screen.getByText("Please complete all fields.")).toBeTruthy()
    );

    fillForm({ password: "Password123", confirm: "Different123" });
    fireEvent.click(submitBtn);

    await waitFor(() =>
      expect(screen.getByText("Passwords do not match.")).toBeTruthy()
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the server error and stays logged out on 409 conflict", async () => {
    mockFetch([
      [
        "POST /signup",
        () => jsonResponse({ message: "An account with this email already exists." }, 409),
      ],
    ]);

    renderAt("/signup", <Signup />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /create student account/i }));

    expect(
      await screen.findByText("An account with this email already exists.")
    ).toBeTruthy();
    expect(getStoredUser()).toBeNull();
  });
});
