import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "../App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function mockSharedEndpoints() {
  return (path: string) => {
    if (path === "/api/profile/") {
      return jsonResponse({ detail: "Profile is not configured." }, 404);
    }
    if (path === "/api/social-links/") {
      return jsonResponse([]);
    }
    throw new Error(`Unexpected request: ${path}`);
  };
}

function setFetch(handler: (path: string) => Response) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => handler(String(input))),
  );
}

describe("certifications and CV pages", () => {
  it("shows certificate details and only real verification and file actions", async () => {
    const shared = mockSharedEndpoints();
    setFetch((path) => {
      if (path === "/api/certifications/") {
        return jsonResponse([
          {
            title: "Secure Systems",
            issuer: "Verified Institute",
            issue_date: "2025-03-04",
            expiry_date: null,
            credential_url: "https://verify.example/credential/123",
            file: "https://media.example/certificates/secure-systems.pdf",
            file_type: "pdf",
            is_featured: true,
          },
          {
            title: "Completed Training",
            issuer: "Another Institute",
            issue_date: "2024-01-02",
            expiry_date: null,
            credential_url: null,
            file: null,
            file_type: null,
            is_featured: false,
          },
        ]);
      }
      return shared(path);
    });

    render(
      <MemoryRouter initialEntries={["/certifications"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Secure Systems" })).toBeTruthy();
    expect(screen.getByText("Verified Institute")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Verify credential" }).getAttribute("href")).toBe(
      "https://verify.example/credential/123",
    );
    expect(screen.getByRole("button", { name: "View certificate" })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Verify credential" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "View certificate" })).toHaveLength(1);
  });

  it("opens a native certificate dialog and returns focus to its trigger", async () => {
    const shared = mockSharedEndpoints();
    setFetch((path) => {
      if (path === "/api/certifications/") {
        return jsonResponse([
          {
            title: "Secure Systems",
            issuer: "Verified Institute",
            issue_date: "2025-03-04",
            expiry_date: null,
            credential_url: null,
            file: "https://media.example/certificates/secure-systems.pdf",
            file_type: "pdf",
            is_featured: false,
          },
        ]);
      }
      return shared(path);
    });

    render(
      <MemoryRouter initialEntries={["/certifications"]}>
        <App />
      </MemoryRouter>,
    );

    const trigger = await screen.findByRole("button", { name: "View certificate" });
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Secure Systems" });
    expect(dialog.tagName).toBe("DIALOG");
    expect(dialog.hasAttribute("open")).toBe(true);
    expect(within(dialog).getByLabelText("Secure Systems document").getAttribute("data")).toBe(
      "https://media.example/certificates/secure-systems.pdf",
    );

    fireEvent.keyDown(dialog, { key: "Escape" });

    expect(screen.queryByRole("dialog", { name: "Secure Systems" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("renders a CV preview with a download fallback at the API download endpoint", async () => {
    const shared = mockSharedEndpoints();
    setFetch((path) => {
      if (path === "/api/cvs/") {
        return jsonResponse([
          {
            slug: "backend",
            title: "Backend CV",
            description: "A verified backend profile.",
            target_role: "Backend roles",
            file: "https://media.example/cvs/backend.pdf",
            download_url: "https://example.test/api/cvs/backend/download/",
            version: "2.1",
            updated_at: "2026-12-01T09:30:00+05:45",
          },
        ]);
      }
      return shared(path);
    });

    render(
      <MemoryRouter initialEntries={["/cv"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Backend CV" })).toBeTruthy();
    expect(screen.getByText("Backend roles")).toBeTruthy();
    const download = screen.getByRole("link", { name: "Download CV" });
    expect(download.getAttribute("href")).toBe("/api/cvs/backend/download/");

    fireEvent.click(screen.getByRole("button", { name: "Preview Backend CV" }));
    const dialog = screen.getByRole("dialog", { name: "Backend CV" });
    expect(within(dialog).getByLabelText("Backend CV document").getAttribute("data")).toBe(
      "https://media.example/cvs/backend.pdf",
    );
    const pdfObject = within(dialog).getByLabelText("Backend CV document");
    expect(
      within(pdfObject).getByRole("link", { name: "Download PDF" }).getAttribute("href"),
    ).toBe("/api/cvs/backend/download/");
    expect(within(dialog).getAllByRole("link", { name: "Download PDF" })).toHaveLength(2);
  });

  it("hides certificate and CV file actions when their URLs or files are absent", async () => {
    const shared = mockSharedEndpoints();
    setFetch((path) => {
      if (path === "/api/certifications/") {
        return jsonResponse([
          {
            title: "Unlinked Certificate",
            issuer: "Verified Institute",
            issue_date: "2025-03-04",
            expiry_date: null,
            credential_url: "",
            file: "",
            file_type: null,
            is_featured: false,
          },
        ]);
      }
      if (path === "/api/cvs/") {
        return jsonResponse([
          {
            slug: "unavailable",
            title: "Unavailable CV",
            description: "",
            target_role: "All roles",
            file: null,
            download_url: "",
            version: "1.0",
            updated_at: "2026-12-01T09:30:00+05:45",
          },
        ]);
      }
      return shared(path);
    });

    const certificatePage = render(
      <MemoryRouter initialEntries={["/certifications"]}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole("heading", { name: "Unlinked Certificate" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Verify credential" })).toBeNull();
    expect(screen.queryByRole("button", { name: "View certificate" })).toBeNull();

    certificatePage.unmount();
    render(
      <MemoryRouter initialEntries={["/cv"]}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole("heading", { name: "Unavailable CV" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Preview Unavailable CV" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Download CV" })).toBeNull();
  });
});
