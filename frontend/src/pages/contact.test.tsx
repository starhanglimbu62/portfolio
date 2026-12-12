import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

function setFetch(contactResponse?: () => Promise<Response>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
    const path = String(input);

    if (path === "/api/profile/") {
      return jsonResponse({ detail: "Profile is not configured." }, 404);
    }
    if (path === "/api/social-links/") {
      return jsonResponse([]);
    }
    if (path === "/api/contact/" && contactResponse) {
      expect(_init?.method).toBe("POST");
      return contactResponse();
    }

    throw new Error(`Unexpected request: ${path}`);
  });

  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderContactPage() {
  return render(
    <MemoryRouter initialEntries={["/contact"]}>
      <App />
    </MemoryRouter>,
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Backend role" } });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: "I would like to discuss a backend engineering opportunity." },
  });
}

describe("contact page", () => {
  it("renders visible labeled fields and an inaccessible blank honeypot", async () => {
    setFetch();
    renderContactPage();

    expect(await screen.findByRole("heading", { name: "Contact", level: 1 })).toBeTruthy();
    for (const label of ["Name", "Email", "Subject", "Message"]) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }

    const honeypot = document.querySelector<HTMLInputElement>('[name="website"]');
    expect(honeypot).not.toBeNull();
    expect(honeypot?.value).toBe("");
    expect(honeypot?.parentElement?.getAttribute("aria-hidden")).toBe("true");
    expect(honeypot?.tabIndex).toBe(-1);
    expect(document.querySelector('[name="ip"], [name="user_agent"]')).toBeNull();
  });

  it("uses browser constraints for the contract field lengths", async () => {
    setFetch();
    renderContactPage();

    const form = (await screen.findByRole("form", {
      name: "Send a message",
    })) as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    expect(screen.getByLabelText("Name").getAttribute("minLength")).toBe("2");
    expect(screen.getByLabelText("Name").getAttribute("maxLength")).toBe("120");
    expect(screen.getByLabelText("Email").getAttribute("maxLength")).toBe("254");
    expect(screen.getByLabelText("Subject").getAttribute("minLength")).toBe("3");
    expect(screen.getByLabelText("Subject").getAttribute("maxLength")).toBe("160");
    expect(screen.getByLabelText("Message").getAttribute("minLength")).toBe("20");
    expect(screen.getByLabelText("Message").getAttribute("maxLength")).toBe("4000");
  });

  it("disables submit while the request is pending and sends only approved fields", async () => {
    let resolveResponse: (response: Response) => void = () => undefined;
    const fetchMock = setFetch(
      () =>
        new Promise<Response>((resolve) => {
          resolveResponse = resolve;
        }),
    );
    renderContactPage();

    fillValidForm();
    fireEvent.click(await screen.findByRole("button", { name: "Send message" }));

    expect(screen.getByRole("button", { name: "Sending…" }).hasAttribute("disabled")).toBe(true);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      "/api/contact/",
      expect.objectContaining({ method: "POST" }),
    ));

    const [, options] = fetchMock.mock.calls.find(([path]) => path === "/api/contact/") ?? [];
    expect(JSON.parse(String(options?.body))).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Backend role",
      message: "I would like to discuss a backend engineering opportunity.",
      website: "",
    });

    resolveResponse(jsonResponse({ detail: "Message received." }, 201));
    expect((await screen.findByRole("status")).textContent).toMatch(/message received/i);
  });

  it("shows a success state after an accepted submission", async () => {
    setFetch(async () => jsonResponse({ detail: "Message received." }, 201));
    renderContactPage();

    fillValidForm();
    fireEvent.click(await screen.findByRole("button", { name: "Send message" }));

    expect((await screen.findByRole("status")).textContent).toMatch(/message received/i);
    expect(screen.queryByRole("form", { name: "Send a message" })).toBeNull();
  });

  it("connects 400 field errors to their inputs accessibly", async () => {
    setFetch(async () =>
      jsonResponse(
        {
          email: ["Enter a valid email address."],
          message: ["Ensure this field has at least 20 characters."],
        },
        400,
      ),
    );
    renderContactPage();

    fillValidForm();
    fireEvent.click(await screen.findByRole("button", { name: "Send message" }));

    const email = await screen.findByLabelText("Email");
    const message = screen.getByLabelText("Message");
    expect(email.getAttribute("aria-invalid")).toBe("true");
    expect(message.getAttribute("aria-invalid")).toBe("true");
    expect(email.getAttribute("aria-describedby")).toContain("email-error");
    expect(message.getAttribute("aria-describedby")).toContain("message-error");
    expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
    expect(screen.getByText("Ensure this field has at least 20 characters.")).toBeTruthy();
  });

  it("shows an explicit throttling message for a 429 response", async () => {
    setFetch(async () =>
      jsonResponse({ detail: "Request was throttled. Expected available in 3400 seconds." }, 429),
    );
    renderContactPage();

    fillValidForm();
    fireEvent.click(await screen.findByRole("button", { name: "Send message" }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/too many messages/i);
    expect(screen.getByRole("button", { name: "Send message" }).hasAttribute("disabled")).toBe(
      false,
    );
  });
});
