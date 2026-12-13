import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

// A JWT-shaped token. The frontend only reads `exp` from it; the server is
// what verifies signatures, so the signature here is a placeholder.
export function fakeToken({ expiresInSeconds = 3600 } = {}) {
  const encode = (value) =>
    btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

  return [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: "user-id", exp: Math.floor(Date.now() / 1000) + expiresInSeconds }),
    "signature",
  ].join(".");
}

export function jsonResponse(body, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  );
}

// Replaces fetch with a function that answers by URL pattern and records calls
export function mockFetch(routes) {
  const fetchMock = vi.fn((url, options = {}) => {
    const method = options.method || "GET";

    for (const [pattern, handler] of routes) {
      const [routeMethod, routePath] = pattern.split(" ");

      if (routeMethod === method && String(url).includes(routePath)) {
        return handler(url, options);
      }
    }

    return jsonResponse({ message: `Unexpected request ${method} ${url}` }, 500);
  });

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}

export function renderAt(path, element, routePath = path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={routePath} element={element} />
        <Route path="/" element={<p>Home page</p>} />
        {routePath !== "/login" && <Route path="/login" element={<p>Login page</p>} />}
        <Route path="/submit-offer" element={<p>Submit offer page</p>} />
      </Routes>
    </MemoryRouter>
  );
}
