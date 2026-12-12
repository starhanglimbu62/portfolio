import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useApi } from "./useApi";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useApi", () => {
  it("aborts an in-flight request when the hook unmounts", () => {
    let requestSignal: AbortSignal | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
        requestSignal = init?.signal ?? undefined;
        return new Promise<Response>(() => {});
      }),
    );

    const { unmount } = renderHook(() => useApi<{ status: string }>("/api/health/"));

    act(() => unmount());

    expect(requestSignal?.aborted).toBe(true);
  });

  it("does not reuse stale data when the same path is enabled again", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: "ok" })))
      .mockImplementationOnce(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ path }: { path: string | null }) => useApi<{ status: string }>(path),
      { initialProps: { path: "/api/health/" as string | null } },
    );

    await waitFor(() => expect(result.current.data).toEqual({ status: "ok" }));
    rerender({ path: null });
    expect(result.current).toMatchObject({ data: null, isLoading: false });

    rerender({ path: "/api/health/" });
    expect(result.current).toMatchObject({ data: null, isLoading: true });
  });
});
