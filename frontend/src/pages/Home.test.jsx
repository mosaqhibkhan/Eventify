import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import Home from "./Home";
import { jsonResponse, mockFetch, renderAt } from "../test/utils";

function makeEvents(page) {
  return Array.from({ length: page === 1 ? 12 : 3 }, (_, index) => ({
    _id: `event-${page}-${index}`,
    collegeName: "NIE Mysuru",
    eventName: `Page ${page} Event ${index + 1}`,
    date: "2030-03-20",
    itemsNeeded: [],
  }));
}

function eventsHandler(url) {
  const params = new URL(url).searchParams;
  const page = Number(params.get("page"));

  return jsonResponse({
    events: makeEvents(page),
    pagination: {
      page,
      limit: 12,
      total: 15,
      totalPages: 2,
      hasPrevPage: page > 1,
      hasNextPage: page < 2,
    },
  });
}

const trendingRoute = [
  "GET /trending",
  () =>
    jsonResponse([
      {
        _id: "hot",
        offersCount: 4,
        event: { _id: "hot", collegeName: "RVCE", eventName: "Hot Event", date: "2030-01-01", itemsNeeded: [] },
      },
    ]),
];

describe("Home page", () => {
  it("shows the first page, the total and trending events from the API", async () => {
    mockFetch([["GET /events", eventsHandler], trendingRoute]);

    renderAt("/home", <Home />);

    expect(await screen.findByText("Page 1 Event 1")).toBeTruthy();
    expect(screen.getByText("15 events")).toBeTruthy();
    expect(screen.getByText("Page 1 of 2")).toBeTruthy();
    expect(await screen.findByText("Hot Event")).toBeTruthy();
  });

  it("requests the next page when Next is clicked", async () => {
    const fetchMock = mockFetch([["GET /events", eventsHandler], trendingRoute]);

    renderAt("/home", <Home />);
    await screen.findByText("Page 1 Event 1");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(await screen.findByText("Page 2 Event 1")).toBeTruthy();

    const eventCalls = fetchMock.mock.calls
      .map(([url]) => String(url))
      .filter((url) => url.includes("/events?"));
    expect(eventCalls.at(-1)).toContain("page=2");
  });

  it("searches on the server and resets to page 1", async () => {
    const fetchMock = mockFetch([["GET /events", eventsHandler], trendingRoute]);

    renderAt("/home", <Home />);
    await screen.findByText("Page 1 Event 1");

    fireEvent.change(screen.getByPlaceholderText(/search events by college/i), {
      target: { value: "nie" },
    });

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes("search=nie") && url.includes("page=1"))).toBe(true);
    });
  });

  it("shows an error state when events fail to load", async () => {
    mockFetch([["GET /events", () => jsonResponse({ message: "down" }, 500)], trendingRoute]);

    renderAt("/home", <Home />);

    expect(await screen.findByText("Unable to load events")).toBeTruthy();
  });
});
