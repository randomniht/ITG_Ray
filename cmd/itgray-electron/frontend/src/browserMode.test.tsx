import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";

afterEach(() => {
  cleanup();
});

describe("browser mode", () => {
  it("renders the dashboard without the Electron preload bridge", async () => {
    delete (window as unknown as { itg?: unknown }).itg;

    const { installBrowserBridge } = await import("./lib/itg/browserBridge");
    installBrowserBridge();
    const { default: App } = await import("./App");

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText("Dashboard").length).toBeGreaterThan(0);
    });
  }, 30000);
});
