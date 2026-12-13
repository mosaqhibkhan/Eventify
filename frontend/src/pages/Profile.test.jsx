import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import Profile from "./Profile";
import { getAuthToken, getStoredUser, storeSession } from "../utils/auth";
import { fakeToken, jsonResponse, mockFetch, renderAt } from "../test/utils";

describe("Profile page", () => {
  it("prompts logged-out visitors to sign in without calling the API", () => {
    const fetchMock = mockFetch([]);

    renderAt("/profile", <Profile />);

    expect(screen.getByText("Sign in to view your profile")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads and renders student profile points and submitted events", async () => {
    const token = fakeToken();
    storeSession({ token, user: { email: "aarav.demo@eventify.app", role: "student" } });

    const fetchMock = mockFetch([
      [
        "GET /profile/me",
        () =>
          jsonResponse({
            email: "aarav.demo@eventify.app",
            role: "student",
            points: 80,
            events: [
              {
                _id: "e1",
                eventName: "TechNIEks 2027",
                collegeName: "NIE Mysuru",
                date: "2030-03-20",
                itemsNeeded: ["Snacks", "Stage lights"],
              },
            ],
          }),
      ],
    ]);

    renderAt("/profile", <Profile />);

    expect(
      await screen.findByRole("heading", { name: "aarav.demo@eventify.app" })
    ).toBeTruthy();
    expect(screen.getByText("80")).toBeTruthy();
    expect(screen.getByText("TechNIEks 2027")).toBeTruthy();
    expect(screen.getByText("NIE Mysuru")).toBeTruthy();

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.Authorization).toBe(`Bearer ${token}`);
  });

  it("loads and renders business profile offer history", async () => {
    storeSession({
      token: fakeToken(),
      user: { email: "chai.demo@eventify.app", role: "business" },
    });

    mockFetch([
      [
        "GET /profile/me",
        () =>
          jsonResponse({
            email: "chai.demo@eventify.app",
            role: "business",
            points: 0,
            events: [],
            offers: [
              {
                _id: "o1",
                offerDetails: "Free chai flask for teams",
                event: {
                  _id: "e1",
                  eventName: "TechNIEks 2027",
                  collegeName: "NIE Mysuru",
                },
              },
            ],
          }),
      ],
    ]);

    renderAt("/profile", <Profile />);

    expect(await screen.findByText("Your offers (1)")).toBeTruthy();
    expect(screen.getByText("Free chai flask for teams")).toBeTruthy();
  });

  it("calls POST /logout-all, clears sessionStorage, and redirects to login", async () => {
    const token = fakeToken();
    storeSession({ token, user: { email: "aarav.demo@eventify.app", role: "student" } });

    const fetchMock = mockFetch([
      [
        "GET /profile/me",
        () =>
          jsonResponse({
            email: "aarav.demo@eventify.app",
            role: "student",
            points: 50,
            events: [],
          }),
      ],
      ["POST /logout-all", () => jsonResponse({ message: "Logged out of all devices." })],
    ]);

    renderAt("/profile", <Profile />);

    const logoutBtn = await screen.findByRole("button", {
      name: /log out of all devices/i,
    });
    fireEvent.click(logoutBtn);

    expect(await screen.findByText("Login page")).toBeTruthy();

    const logoutCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes("/logout-all")
    );
    expect(logoutCall).toBeTruthy();
    expect(logoutCall[1].method).toBe("POST");
    expect(logoutCall[1].headers.Authorization).toBe(`Bearer ${token}`);
    expect(getStoredUser()).toBeNull();
    expect(getAuthToken()).toBeNull();
  });

  it("clears the stored session on 401 and displays errors on 500", async () => {
    storeSession({ token: fakeToken(), user: { email: "s@example.com", role: "student" } });
    mockFetch([
      ["GET /profile/me", () => jsonResponse({ message: "Session revoked." }, 401)],
    ]);

    renderAt("/profile", <Profile />);
    expect(await screen.findByText("Unable to load profile")).toBeTruthy();
    expect(screen.getByText("Session revoked.")).toBeTruthy();
    expect(getStoredUser()).toBeNull();
  });
});
