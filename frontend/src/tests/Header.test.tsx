import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import { Header } from "../components/Header";

afterEach(cleanup);

function renderHeader() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Header profile={{ display_name: "Star Hang Limbu", availability: { status: "Open", note: "" } }} />
      <main id="main">
        <h1 tabIndex={-1}>Home</h1>
      </main>
    </MemoryRouter>,
  );
}

describe("Header mobile navigation", () => {
  it("provides a skip link to the main content", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: /skip to main content/i }).getAttribute("href")).toBe(
      "#main",
    );
  });

  it("traps Tab within the open menu and wraps in both directions", () => {
    renderHeader();
    const trigger = screen.getByRole("button", { name: /open menu/i });
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: /site navigation/i });
    const firstLink = within(dialog).getByRole("link", { name: "Work" });
    const lastLink = within(dialog).getByRole("link", { name: "Contact" });
    const firstFocusable = within(dialog).getByRole("button", { name: "Close menu" });
    expect(document.activeElement).toBe(firstLink);

    lastLink.focus();
    fireEvent.keyDown(lastLink, { key: "Tab" });
    expect(document.activeElement).toBe(firstFocusable);

    firstFocusable.focus();
    fireEvent.keyDown(firstFocusable, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(lastLink);
  });

  it("closes on Escape and returns focus to the trigger", () => {
    renderHeader();
    const trigger = screen.getByRole("button", { name: /open menu/i });
    fireEvent.click(trigger);

    fireEvent.keyDown(screen.getByRole("dialog", { name: /site navigation/i }), {
      key: "Escape",
    });

    expect(screen.queryByRole("dialog", { name: /site navigation/i })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("returns focus to the trigger when the close button is activated", () => {
    renderHeader();
    const trigger = screen.getByRole("button", { name: /open menu/i });
    fireEvent.click(trigger);
    fireEvent.click(
      within(screen.getByRole("dialog", { name: /site navigation/i })).getByRole("button", {
        name: "Close menu",
      }),
    );

    expect(screen.queryByRole("dialog", { name: /site navigation/i })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("closes when a route is selected", async () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: /open menu/i }));

    fireEvent.click(
      within(screen.getByRole("dialog", { name: /site navigation/i })).getByRole("link", {
        name: "About",
      }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /site navigation/i })).toBeNull();
    });
  });

  it("closes and restores body scrolling when the desktop breakpoint is reached", () => {
    let changeListener: ((event: MediaQueryListEvent) => void) | undefined;
    const mediaQueryList = {
      matches: false,
      media: "(min-width: 48rem)",
      onchange: null,
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        changeListener = listener as (event: MediaQueryListEvent) => void;
      },
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
    vi.stubGlobal("matchMedia", () => mediaQueryList as unknown as MediaQueryList);

    renderHeader();
    const trigger = screen.getByRole("button", { name: /open menu/i });
    fireEvent.click(trigger);
    expect(document.body.style.overflow).toBe("hidden");

    act(() => {
      changeListener?.({ matches: true } as MediaQueryListEvent);
    });

    expect(screen.queryByRole("dialog", { name: /site navigation/i })).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).not.toBe(trigger);
  });
});
