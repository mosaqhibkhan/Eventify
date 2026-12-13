import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";

import Terms from "./Terms";
import Privacy from "./Privacy";
import { renderAt } from "../test/utils";

describe("Legal pages and footer links", () => {
  it("renders Terms of Service and footer links to Privacy Policy", () => {
    renderAt("/terms", <Terms />);

    expect(
      screen.getByRole("heading", { name: "Terms of Service" })
    ).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /privacy/i }).length).toBeGreaterThan(0);
  });

  it("renders Privacy Policy and footer links to Terms of Service", () => {
    renderAt("/privacy", <Privacy />);

    expect(
      screen.getByRole("heading", { name: "Privacy Policy" })
    ).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /terms/i }).length).toBeGreaterThan(0);
  });
});
