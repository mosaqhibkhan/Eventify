import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";

import EventDetails from "./EventDetails";
import { jsonResponse, mockFetch, renderAt } from "../test/utils";

const id = "6650a1b2c3d4e5f601234567";

describe("Event details page", () => {
  it("loads only the requested event and its offers", async () => {
    const fetchMock = mockFetch([
      [
        `GET /events/${id}`,
        () =>
          jsonResponse({
            _id: id,
            collegeName: "NIE Mysuru",
            eventName: "TechFest",
            date: "2030-03-20",
            itemsNeeded: ["Snacks"],
          }),
      ],
      [
        `GET /offers/${id}`,
        () =>
          jsonResponse([
            { _id: "o1", eventId: id, businessName: "Campus Cafe", offerDetails: "20% off coffee" },
          ]),
      ],
    ]);

    renderAt(`/events/${id}`, <EventDetails />, "/events/:id");

    expect((await screen.findAllByText("TechFest")).length).toBeGreaterThan(0);
    expect(await screen.findByText("20% off coffee")).toBeTruthy();

    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls.some((url) => url.endsWith(`/events/${id}`))).toBe(true);
    expect(urls.some((url) => url.endsWith("/events"))).toBe(false);
  });

  it("shows a not-found message for unknown events", async () => {
    mockFetch([
      [`GET /events/${id}`, () => jsonResponse({ message: "Event not found." }, 404)],
      [`GET /offers/${id}`, () => jsonResponse([])],
    ]);

    renderAt(`/events/${id}`, <EventDetails />, "/events/:id");

    expect(await screen.findByText("The requested event could not be found.")).toBeTruthy();
  });
});
