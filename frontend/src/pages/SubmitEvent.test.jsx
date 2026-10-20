import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import SubmitEvent from "./SubmitEvent";
import { getStoredUser, storeSession } from "../utils/auth";
import { fakeToken, jsonResponse, mockFetch, renderAt } from "../test/utils";

function loginAs(role) {
  const token = fakeToken();
  storeSession({ token, user: { email: `${role}@example.com`, role } });
  return token;
}

function fillForm() {
  fireEvent.change(screen.getByLabelText(/college name/i), {
    target: { value: "NIE Mysuru" },
  });
  fireEvent.change(screen.getByLabelText(/event name/i), {
    target: { value: "TechFest" },
  });
  fireEvent.change(screen.getByLabelText(/date/i), {
    target: { value: "2030-03-20" },
  });
  fireEvent.change(screen.getByLabelText(/items needed|requirements|needs/i), {
    target: { value: "Snacks, Chairs" },
  });
}

describe("Submit Event page", () => {
  it("asks visitors who are not logged in to sign in", () => {
    renderAt("/submit-event", <SubmitEvent />);

    expect(screen.getByText("Sign in to report events")).toBeTruthy();
  });

  it("treats business accounts as not allowed", () => {
    loginAs("business");
    renderAt("/submit-event", <SubmitEvent />);

    expect(screen.getByText("Sign in to report events")).toBeTruthy();
  });

  it("sends the token and no reporter email, then shows the reward message", async () => {
    const token = loginAs("student");

    const fetchMock = mockFetch([
      [
        "POST /add-event",
        () =>
          jsonResponse(
            {
              message: "Event submitted! You are the first reporter (+50 points).",
              position: 1,
              pointsAwarded: 50,
            },
            201
          ),
      ],
    ]);

    renderAt("/submit-event", <SubmitEvent />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /submit event/i }));

    expect(
      await screen.findByText("Event submitted! You are the first reporter (+50 points).")
    ).toBeTruthy();

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.Authorization).toBe(`Bearer ${token}`);

    const body = JSON.parse(options.body);
    expect(body).toEqual({
      collegeName: "NIE Mysuru",
      eventName: "TechFest",
      date: "2030-03-20",
      itemsNeeded: ["Snacks", "Chairs"],
    });
    expect(body.submittedBy).toBeUndefined();
  });

  it("shows a duplicate-report error from the server", async () => {
    loginAs("student");
    mockFetch([
      ["POST /add-event", () => jsonResponse({ message: "You have already reported this event." }, 409)],
    ]);

    renderAt("/submit-event", <SubmitEvent />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /submit event/i }));

    expect(await screen.findByText("You have already reported this event.")).toBeTruthy();
    expect(getStoredUser()).not.toBeNull();
  });

  it("logs out locally when the server rejects the token", async () => {
    loginAs("student");
    mockFetch([
      [
        "POST /add-event",
        () => jsonResponse({ message: "Your session has expired. Please log in again." }, 401),
      ],
    ]);

    renderAt("/submit-event", <SubmitEvent />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /submit event/i }));

    expect(
      await screen.findByText("Your session has expired. Please log in again.")
    ).toBeTruthy();
    expect(getStoredUser()).toBeNull();
  });
});
