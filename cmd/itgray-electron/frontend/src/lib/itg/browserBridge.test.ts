import { beforeEach, describe, expect, it } from "vitest";
import { installBrowserBridge } from "./browserBridge";

type Itg = {
  on: (topic: string, cb: (payload: unknown) => void) => () => void;
  app: { getSnapshot: () => Promise<any> };
  settings: { get: () => Promise<any> };
  run: { connect: (params: { serverId: string; mode: string }) => Promise<unknown>; disconnect: () => Promise<unknown> };
};

const api = () => (window as unknown as { itg: Itg }).itg;

describe("browserBridge", () => {
  beforeEach(() => {
    delete (window as unknown as { itg?: unknown }).itg;
    installBrowserBridge();
  });

  it("installs an event surface and demo snapshot", async () => {
    const off = api().on("vpn.status", () => {});
    expect(typeof off).toBe("function");
    off();

    const snapshot = await api().app.getSnapshot();
    expect(snapshot.servers.length).toBeGreaterThan(0);
    expect(snapshot.onboarded).toBe(true);
    expect(snapshot.status).toBe("idle");
    expect((await api().settings.get()).general.language).toBe("en");
  });

  it("emits vpn status changes for demo connect and disconnect", async () => {
    const statuses: string[] = [];
    const off = api().on("vpn.status", (payload: any) => statuses.push(payload.status));

    await api().run.connect({ serverId: "demo-us", mode: "tun" });
    await api().run.disconnect();
    off();

    expect(statuses).toEqual(["connected", "idle"]);
  });
});
