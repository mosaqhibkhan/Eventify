import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import Leaderboard from "./Leaderboard";
import { jsonResponse, mockFetch, renderAt } from "../test/utils";

const sampleEvents = [
  {
    _id: "e1",
    eventName: "TechNIEks 2027",
    collegeName: "NIE Mysuru",
    date: "2030-03-20",
    leaderboard: [
      { position: 1, displayName: "aa***", reward: 50, points: 310 },
      { position: 2, displayName: "pr***", reward: 30, points: 290 },
    ],
  },
  {
    _id: "e2",
    eventName: "8th Mile Cultural Fest",
    collegeName: "RV College of Engineering",
    date: "2030-03-25",
    leaderboard: [{ position: 1, displayName: "ro***", reward: 50, points: 280 }],
  },
];

describe("Leaderboard page", () => {
  it("renders event leaderboards, masked reporter names, points, and summary stats", async () => {
    mockFetch([
      [
        "GET /event-leaderboard",
        () => jsonResponse({ events: sampleEvents }),
      ],
    ]);

    renderAt("/leaderboard", <Leaderboard />);

    expect(await screen.findByText("TechNIEks 2027")).toBeTruthy();
    expect(screen.getByText("8th Mile Cultural Fest")).toBeTruthy();
    expect(screen.getByText("aa***")).toBeTruthy();
    expect(screen.getByText("310 pts")).toBeTruthy();
    expect(screen.getByText("Events with reporters")).toBeTruthy();
    expect(screen.getByText("Top reporter entries")).toBeTruthy();
  });

  it("filters events by search query and resets when Clear Search is clicked", async () => {
    mockFetch([
      [
        "GET /event-leaderboard",
        () => jsonResponse({ events: sampleEvents }),
      ],
    ]);

    renderAt("/leaderboard", <Leaderboard />);
    await screen.findByText("TechNIEks 2027");

    const searchInput = screen.getByPlaceholderText(/search by event or college/i);
    fireEvent.change(searchInput, { target: { value: "rv college" } });

    expect(screen.queryByText("TechNIEks 2027")).toBeNull();
    expect(screen.getByText("8th Mile Cultural Fest")).toBeTruthy();

    fireEvent.change(searchInput, { target: { value: "nonexistent" } });
    expect(screen.getByText("No matching events")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /clear search/i }));
    expect(screen.getByText("TechNIEks 2027")).toBeTruthy();
    expect(screen.getByText("8th Mile Cultural Fest")).toBeTruthy();
  });

  it("shows empty and error states appropriately", async () => {
    mockFetch([["GET /event-leaderboard", () => jsonResponse({ events: [] })]]);
    renderAt("/leaderboard", <Leaderboard />);
    expect(await screen.findByText("No leaderboard entries yet")).toBeTruthy();

    mockFetch([
      [
        "GET /event-leaderboard",
        () => jsonResponse({ message: "Leaderboard unavailable" }, 500),
      ],
    ]);
    renderAt("/leaderboard", <Leaderboard />);
    expect(await screen.findByText("Unable to load leaderboard")).toBeTruthy();
    expect(screen.getByText("Leaderboard unavailable")).toBeTruthy();
  });
});
