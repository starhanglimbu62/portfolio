import { afterEach, describe, expect, it, vi } from "vitest";

import { request } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("request", () => {
  it("returns JSON from a successful response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: "ok" }), {
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(request<{ status: string }>("/api/health/")).resolves.toEqual({
      status: "ok",
    });
  });

  it.each([
    [404, "Project was not found."],
    [503, "Service is unavailable."],
  ])("turns an HTTP %i JSON detail into an ApiError", async (status, detail) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail }), {
          status,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(request("/api/projects/missing/")).rejects.toMatchObject({
      name: "ApiError",
      status,
      message: detail,
      detail,
    });
  });

  it("passes an abort signal to fetch and preserves its abort error", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener(
          "abort",
          () => reject(new DOMException("The operation was aborted.", "AbortError")),
          { once: true },
        );
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = request("/api/profile/", { signal: controller.signal });
    controller.abort();

    await expect(result).rejects.toMatchObject({ name: "AbortError" });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/profile/",
      expect.objectContaining({ signal: controller.signal }),
    );
  });
});
