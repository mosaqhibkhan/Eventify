import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import SubmitOffer from "./SubmitOffer";
import { storeSession } from "../utils/auth";
import { fakeToken, jsonResponse, mockFetch, renderAt } from "../test/utils";

const events = [
  {
    _id: "6650a1b2c3d4e5f601234567",
    collegeName: "NIE Mysuru",
    eventName: "TechFest",
    date: "2030-03-20",
    itemsNeeded: ["Snacks"],
  },
];

function eventsRoute() {
  return [
    "GET /events",
    () =>
      jsonResponse({
        events,
        pagination: { page: 1, limit: 50, total: 1, totalPages: 1, hasPrevPage: false, hasNextPage: false },
      }),
  ];
}

async function fillForm() {
  const select = await screen.findByLabelText(/event/i, { selector: "select" });
  fireEvent.change(select, { target: { value: events[0]._id } });
  fireEvent.change(screen.getByLabelText(/business name/i), { target: { value: "Campus Cafe" } });
  fireEvent.change(screen.getByLabelText(/offer details/i), { target: { value: "20% off coffee" } });
}

describe("Submit Offer page", () => {
  it("asks visitors who are not business accounts to sign in", () => {
    storeSession({ token: fakeToken(), user: { email: "s@example.com", role: "student" } });
    renderAt("/submit-offer", <SubmitOffer />);

    expect(screen.getByText("Sign in to submit offers")).toBeTruthy();
  });

  it("loads events from the paginated API and submits with the token", async () => {
    const token = fakeToken();
    storeSession({ token, user: { email: "shop@example.com", role: "business" } });

    const fetchMock = mockFetch([
      eventsRoute(),
      ["POST /add-offer", () => jsonResponse({ message: "Offer submitted successfully" }, 201)],
    ]);

    renderAt("/submit-offer", <SubmitOffer />);
    await fillForm();
    fireEvent.click(screen.getByRole("button", { name: /submit business offer/i }));

    expect(await screen.findByText("Offer submitted successfully")).toBeTruthy();

    expect(String(fetchMock.mock.calls[0][0])).toContain("/events?limit=50&upcoming=true");

    const [, options] = fetchMock.mock.calls.find(([url]) => String(url).includes("/add-offer"));
    expect(options.headers.Authorization).toBe(`Bearer ${token}`);
    expect(JSON.parse(options.body)).toEqual({
      eventId: events[0]._id,
      businessName: "Campus Cafe",
      offerDetails: "20% off coffee",
    });
  });

  it("shows the server's error when the offer is rejected", async () => {
    storeSession({ token: fakeToken(), user: { email: "shop@example.com", role: "business" } });

    mockFetch([
      eventsRoute(),
      ["POST /add-offer", () => jsonResponse({ message: "Event not found." }, 404)],
    ]);

    renderAt("/submit-offer", <SubmitOffer />);
    await fillForm();
    fireEvent.click(screen.getByRole("button", { name: /submit business offer/i }));

    expect(await screen.findByText("Event not found.")).toBeTruthy();
  });

  it("shows an error state when events cannot be loaded", async () => {
    storeSession({ token: fakeToken(), user: { email: "shop@example.com", role: "business" } });

    mockFetch([["GET /events", () => jsonResponse({ message: "Something went wrong" }, 500)]]);

    renderAt("/submit-offer", <SubmitOffer />);

    expect(await screen.findByText("Something went wrong")).toBeTruthy();
    expect(screen.getByRole("button", { name: /submit business offer/i }).disabled).toBe(true);
  });
});
