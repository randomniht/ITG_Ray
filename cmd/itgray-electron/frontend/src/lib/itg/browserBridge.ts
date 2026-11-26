type Listener = (payload: unknown) => void;

const listeners = new Map<string, Set<Listener>>();

const demoTime = () => new Date().toISOString();

const demoServers = [
  {
    id: "demo-us",
    name: "Demo US",
    country: "US",
    address: "us.demo.example",
    transport: "reality",
    security: "tls",
    latencyMs: 42,
    origin: "manual",
    favorite: true,
    tags: ["demo"],
    uri: "vless://demo-us@us.demo.example:443?security=reality#Demo%20US",
  },
  {
    id: "demo-de",
    name: "Demo DE",
    country: "DE",
    address: "de.demo.example",
    transport: "reality",
    security: "tls",
    latencyMs: 68,
    origin: "manual",
    favorite: false,
    tags: ["demo"],
    uri: "vless://demo-de@de.demo.example:443?security=reality#Demo%20DE",
  },
  {
    id: "demo-nl",
    name: "Demo NL",
    country: "NL",
    address: "nl.demo.example",
    transport: "ws",
    security: "tls",
    latencyMs: 91,
    origin: "manual",
    favorite: false,
    tags: ["demo"],
    uri: "vless://demo-nl@nl.demo.example:443?security=tls#Demo%20NL",
  },
];

const demoSubs = [
  {
    id: "demo-sub-1",
    name: "Demo subscription",
    url: "https://sub.demo.example/itgray",
    updateInterval: 3600,
    lastSyncAt: demoTime(),
    lastSyncStatus: "ok",
    lastSyncMessage: "demo",
    serverCount: 12,
    upload: 1024 * 1024 * 40,
    download: 1024 * 1024 * 320,
    total: 1024 * 1024 * 1024,
    expire: null,
    userAgent: "",
  },
];

const demoRules = [
  {
    id: "rule-demo-1",
    name: "Example domains",
    enabled: true,
    action: "proxy",
    conditions: { domains: [{ kind: "suffix", value: "example.com" }] },
  },
  {
    id: "rule-demo-2",
    name: "Local networks",
    enabled: true,
    action: "direct",
    conditions: { ip_cidrs: ["10.0.0.0/8", "192.168.0.0/16"] },
  },
  {
    id: "rule-demo-3",
    name: "Block ads",
    enabled: false,
    action: "block",
    conditions: { domains: [{ kind: "contains", value: "ads" }] },
  },
];

const demoGroups = () => [
  {
    id: "group-demo-main",
    name: "My rules",
    locked: false,
    enabled: true,
    rules: demoRules.map((rule) => ({ ...rule, conditions: { ...rule.conditions } })),
  },
];

const demoSettings = () => ({
  general: {
    language: "en",
    autostart: false,
    startMinimized: false,
    autoConnect: false,
  },
  network: {
    defaultMode: "tun",
    tunCidr: "198.18.0.1/15",
    tunMtu: 1500,
    tunName: "itgray",
    socksPort: 1080,
    httpPort: 8888,
    allowLan: false,
    ipv6Mode: "prefer-v4",
    geoSource: { preset: "runetfreedom", customURL: "" },
    dns: { mode: "auto", servers: [] },
  },
  killSwitch: { enabled: true, alwaysOn: false },
  subscriptions: {
    defaultUpdateInterval: 3600,
    userAgent: "",
    hwidEnabled: true,
    sendDeviceOS: true,
    sendOSVersion: true,
    sendDeviceModel: true,
  },
  notifications: {
    onConnected: true,
    onDisconnected: true,
    quotaLow: true,
    onSubSynced: false,
    sound: true,
  },
  debug: { logLevel: "info" },
  about: {
    version: "browser-demo",
    gitRev: "browser",
    buildDate: demoTime(),
    backend: "browser-bridge",
  },
  security: { method: "auto", available: true },
});

const demoStats = (period: string) => {
  const now = Date.now();
  const series = Array.from({ length: 24 }, (_, index) => {
    const down = Math.round(20_000 + Math.sin(index / 3) * 12_000 + index * 900);
    const up = Math.round(4_000 + Math.cos(index / 4) * 2_000);
    return {
      start: new Date(now - (23 - index) * 3_600_000).toISOString(),
      down,
      up,
      downProxy: down,
      downDirect: 0,
      upProxy: up,
      upDirect: 0,
    };
  });
  const down = series.reduce((sum, point) => sum + point.down, 0);
  const up = series.reduce((sum, point) => sum + point.up, 0);
  return {
    period,
    down,
    up,
    downProxy: down,
    downDirect: 0,
    upProxy: up,
    upDirect: 0,
    blocked: 128,
    onlineSeconds: 24 * 3600,
    sessions: 17,
    series,
    apps: [
      { app: "chrome", down: Math.round(down * 0.6), up: Math.round(up * 0.6), downProxy: Math.round(down * 0.6), upProxy: Math.round(up * 0.6) },
      { app: "code", down: Math.round(down * 0.25), up: Math.round(up * 0.25), downProxy: Math.round(down * 0.25), upProxy: Math.round(up * 0.25) },
      { app: "other", down: Math.round(down * 0.15), up: Math.round(up * 0.15), downProxy: Math.round(down * 0.15), upProxy: Math.round(up * 0.15) },
    ],
    rules: demoRules.map((rule) => ({
      ruleId: rule.id,
      ruleName: rule.name,
      action: rule.action,
      route: rule.action === "block" ? "block" : rule.action,
      serverId: rule.action === "proxy" ? "demo-us" : undefined,
      serverName: rule.action === "proxy" ? "Demo US" : undefined,
      conns: rule.action === "proxy" ? 42 : rule.action === "direct" ? 11 : 5,
    })),
  };
};

const demoLogs = () => {
  const base = Date.now();
  return [
    { seq: 1, time: new Date(base - 4000).toISOString(), level: "INFO", source: "bridge", message: "browser demo bridge ready" },
    { seq: 2, time: new Date(base - 3000).toISOString(), level: "INFO", source: "sing-box", message: "demo route table loaded" },
    { seq: 3, time: new Date(base - 2000).toISOString(), level: "DEBUG", source: "xray", message: "demo probe: us.demo.example 42ms" },
    { seq: 4, time: new Date(base - 1000).toISOString(), level: "INFO", source: "helper", message: "demo helper state: running" },
  ];
};

function emit(topic: string, payload?: unknown): void {
  for (const cb of listeners.get(topic) ?? []) cb(payload);
}

function on(topic: string, cb: Listener): () => void {
  let set = listeners.get(topic);
  if (!set) {
    set = new Set();
    listeners.set(topic, set);
  }
  set.add(cb);
  return () => {
    set?.delete(cb);
    if (set?.size === 0) listeners.delete(topic);
  };
}

function createApi() {
  let servers = demoServers.map((server) => ({ ...server, tags: [...server.tags] }));
  let subs: Array<Record<string, any>> = demoSubs.map((sub) => ({ ...sub }));
  let groups = demoGroups();
  let settings = demoSettings();
  let routingMode = "rule";
  let mode = "tun";
  let connectedServerId: string | null = null;

  const snapshot = () => ({
    status: connectedServerId ? "connected" : "idle",
    currentServer: servers.find((server) => server.id === connectedServerId) ?? null,
    mode,
    speeds: { upBps: 0, downBps: 0, at: demoTime() },
    helperState: "running",
    servers: servers.map((server) => ({ ...server })),
    subs: subs.map((sub) => ({ ...sub })),
    settings: settings,
    onboarded: true,
    version: "browser-demo",
  });

  const vpnStatus = () => {
    const server = servers.find((item) => item.id === connectedServerId);
    emit("vpn.status", {
      status: connectedServerId ? "connected" : "idle",
      serverId: connectedServerId ?? undefined,
      mode,
      connectedAt: Date.now(),
      network: {
        socksPort: settings.network.socksPort,
        httpPort: settings.network.httpPort,
      },
      server,
    });
  };

  return {
    on,
    app: {
      ping: () => Promise.resolve({ pong: Date.now(), version: "browser-demo" }),
      getSnapshot: () => Promise.resolve(snapshot()),
      getPublicIP: () => Promise.resolve("203.0.113.10"),
      quit: () => Promise.resolve(),
      claimAutoConnect: () => Promise.resolve(false),
      getAutostart: () => Promise.resolve(false),
      setAutostart: (enabled: boolean) => Promise.resolve(enabled),
      getPendingDeeplink: () => Promise.resolve(null),
    },
    onboarding: {
      getState: () => Promise.resolve({ onboarded: true }),
      complete: () => Promise.resolve(),
      skip: () => Promise.resolve(),
    },
    settings: {
      get: () => Promise.resolve(settings),
      update: (section: string, patch: Record<string, unknown>) => {
        const sections = settings as unknown as Record<string, Record<string, unknown>>;
        settings = {
          ...settings,
          [section]: { ...sections[section], ...patch },
        } as typeof settings;
        emit("settings.changed");
        return Promise.resolve(settings);
      },
    },
    geo: {
      refresh: () => {
        emit("geo.progress", { stage: "done", percent: 100 });
        return Promise.resolve();
      },
    },
    logs: {
      start: () => Promise.resolve({ entries: demoLogs() }),
      stop: () => Promise.resolve(),
      openFolder: () => Promise.resolve(),
      dirInfo: () => Promise.resolve({ path: "/tmp/itgray-browser-demo", sizeBytes: 4096 }),
      export: () => Promise.resolve({ text: demoLogs().map((entry) => JSON.stringify(entry)).join("\n") }),
      save: () => Promise.resolve(null),
    },
    helper: {
      status: () => Promise.resolve({ state: "running", packageManaged: false, version: "browser-demo", expectedVersion: "browser-demo" }),
      install: () => Promise.resolve(),
      start: () => Promise.resolve(),
      stop: () => Promise.resolve(),
      restart: () => Promise.resolve(),
      reinstall: () => Promise.resolve(),
      installLinux: () => Promise.resolve(),
      uninstallLinux: () => Promise.resolve(),
      startLinux: () => Promise.resolve(),
      stopLinux: () => Promise.resolve(),
      restartLinux: () => Promise.resolve(),
    },
    servers: {
      list: () => Promise.resolve(servers.map((server) => ({ ...server }))),
      add: (params: { uri: string; name: string }) => {
        const server = {
          id: `demo-${Date.now()}`,
          name: params.name || "New demo server",
          country: "US",
          address: "new.demo.example",
          transport: "reality",
          security: "tls",
          latencyMs: 55,
          origin: "manual",
          favorite: false,
          tags: ["demo"],
          uri: params.uri,
        };
        servers = [...servers, server];
        emit("servers.changed");
        return Promise.resolve(server);
      },
      edit: (params: { id: string; uri: string; name: string }) => {
        const current = servers.find((server) => server.id === params.id);
        const server = current ? { ...current, name: params.name, uri: params.uri } : current;
        servers = servers.map((item) => (item.id === params.id && server ? server : item));
        emit("servers.changed");
        return Promise.resolve({ view: server, vlessChanged: false });
      },
      remove: (params: { id: string }) => {
        servers = servers.filter((server) => server.id !== params.id);
        if (connectedServerId === params.id) connectedServerId = null;
        emit("servers.changed");
        vpnStatus();
        return Promise.resolve();
      },
      toggleFavorite: (params: { id: string }) => {
        servers = servers.map((server) =>
          server.id === params.id ? { ...server, favorite: !server.favorite } : server,
        );
        emit("servers.changed");
        return Promise.resolve();
      },
      testLatency: (params: { id: string }) => {
        emit("probe.result", { results: [{ id: params.id, latencyMs: 37 }] });
        return Promise.resolve();
      },
    },
    subs: {
      list: () => Promise.resolve(subs.map((sub) => ({ ...sub }))),
      add: (params: { url: string; name?: string; userAgent?: string }) => {
        const sub = {
          id: `demo-sub-${Date.now()}`,
          name: params.name || "New demo subscription",
          url: params.url,
          updateInterval: 3600,
          lastSyncAt: demoTime(),
          lastSyncStatus: "ok",
          serverCount: 0,
          userAgent: params.userAgent ?? "",
        };
        subs = [...subs, sub];
        emit("sub.synced", { id: sub.id });
        return Promise.resolve(sub);
      },
      edit: (params: { id: string; url: string; userAgent?: string }) => {
        const current = subs.find((sub) => sub.id === params.id);
        const sub = current ? { ...current, url: params.url, userAgent: params.userAgent ?? "" } : current;
        subs = subs.map((item) => (item.id === params.id && sub ? sub : item));
        emit("sub.synced", { id: params.id });
        return Promise.resolve(sub);
      },
      remove: (params: { id: string }) => {
        subs = subs.filter((sub) => sub.id !== params.id);
        emit("sub.synced", { id: params.id });
        return Promise.resolve();
      },
      syncOne: (params: { id: string }) => {
        subs = subs.map((sub) =>
          sub.id === params.id ? { ...sub, lastSyncAt: demoTime(), lastSyncStatus: "ok" } : sub,
        );
        emit("sub.synced", { id: params.id });
        return Promise.resolve(subs.find((sub) => sub.id === params.id));
      },
      syncAll: () => {
        for (const sub of subs) emit("sub.synced", { id: sub.id });
        return Promise.resolve();
      },
      cancelSync: () => Promise.resolve(),
      cancelAll: () => Promise.resolve(),
    },
    rules: {
      list: () => Promise.resolve({ defaultAction: "direct", groups: groups.map((group) => ({ ...group })) }),
      replaceAll: (params: { model: { groups: Array<{ id: string; name: string; enabled: boolean; rules: typeof demoRules }> } }) => {
        groups = params.model.groups.map((group) => ({
          id: group.id,
          name: group.name,
          locked: false,
          enabled: group.enabled,
          rules: group.rules.map((rule) => ({ ...rule })),
        }));
        emit("rules.changed");
        return Promise.resolve();
      },
      groupAdd: (params: { name: string }) => {
        const id = `group-${Date.now()}`;
        groups = [...groups, { id, name: params.name, locked: false, enabled: true, rules: [] }];
        emit("rules.changed");
        return Promise.resolve({ id });
      },
      groupEdit: (params: { id: string; name: string; enabled: boolean }) => {
        groups = groups.map((group) =>
          group.id === params.id ? { ...group, name: params.name, enabled: params.enabled } : group,
        );
        emit("rules.changed");
        return Promise.resolve();
      },
      groupRemove: (params: { id: string }) => {
        groups = groups.filter((group) => group.id !== params.id);
        emit("rules.changed");
        return Promise.resolve();
      },
      ruleAdd: (params: { groupId: string; rule: (typeof demoRules)[number]; beforeId?: string }) => {
        const id = params.rule.id || `rule-${Date.now()}`;
        groups = groups.map((group) =>
          group.id === params.groupId
            ? { ...group, rules: [...group.rules, { ...params.rule, id }] }
            : group,
        );
        emit("rules.changed");
        return Promise.resolve({ id });
      },
      ruleEdit: (params: { rule: (typeof demoRules)[number] }) => {
        groups = groups.map((group) => ({
          ...group,
          rules: group.rules.map((rule) => (rule.id === params.rule.id ? { ...params.rule } : rule)),
        }));
        emit("rules.changed");
        return Promise.resolve();
      },
      ruleRemove: (params: { id: string }) => {
        groups = groups.map((group) => ({
          ...group,
          rules: group.rules.filter((rule) => rule.id !== params.id),
        }));
        emit("rules.changed");
        return Promise.resolve();
      },
      ruleToggle: (params: { id: string }) => {
        groups = groups.map((group) => ({
          ...group,
          rules: group.rules.map((rule) =>
            rule.id === params.id ? { ...rule, enabled: !rule.enabled } : rule,
          ),
        }));
        emit("rules.changed");
        return Promise.resolve();
      },
      ruleMove: (params: { id: string; toGroupId: string }) => {
        const moved = groups.flatMap((group) => group.rules).find((rule) => rule.id === params.id);
        if (moved) {
          groups = groups.map((group) => ({
            ...group,
            rules: group.id === params.toGroupId
              ? [...group.rules, moved]
              : group.rules.filter((rule) => rule.id !== params.id),
          }));
          emit("rules.changed");
        }
        return Promise.resolve();
      },
      importPreview: () =>
        Promise.resolve({
          name: "Demo import",
          groups: demoGroups(),
          proxyCount: demoRules.filter((rule) => rule.action === "proxy").length,
          directCount: demoRules.filter((rule) => rule.action === "direct").length,
          blockCount: demoRules.filter((rule) => rule.action === "block").length,
        }),
      importApply: () => {
        groups = demoGroups();
        emit("rules.changed");
        return Promise.resolve();
      },
      exportGroup: (params: { groupId: string }) =>
        Promise.resolve({ link: `https://rules.demo.example/group/${params.groupId}` }),
    },
    window: {
      minimise: () => Promise.resolve(),
      toggleMaximise: () => Promise.resolve(),
      isMaximised: () => Promise.resolve(false),
      close: () => Promise.resolve(),
    },
    run: {
      connect: (params: { serverId: string; mode: string }) => {
        connectedServerId = params.serverId;
        mode = params.mode;
        vpnStatus();
        return Promise.resolve();
      },
      disconnect: () => {
        connectedServerId = null;
        vpnStatus();
        return Promise.resolve();
      },
      reconnect: (params: { serverId: string; mode: string }) => {
        connectedServerId = params.serverId;
        mode = params.mode;
        vpnStatus();
        return Promise.resolve();
      },
      setRoutingMode: (params: { mode: string }) => {
        routingMode = params.mode;
        emit("routing.mode", { mode: routingMode });
        return Promise.resolve();
      },
      getRoutingMode: () => Promise.resolve({ mode: routingMode }),
      switchMode: (params: { mode: string }) => {
        mode = params.mode;
        vpnStatus();
        return Promise.resolve();
      },
    },
    stats: {
      overview: (params: { period: string }) => Promise.resolve(demoStats(params.period)),
      connections: () =>
        Promise.resolve({
          conns: [
            {
              id: "conn-1",
              app: "chrome",
              host: "api.example.com",
              route: "proxy",
              serverId: "demo-us",
              serverName: "Demo US",
              downBps: 12_000,
              upBps: 1_200,
              start: demoTime(),
            },
            {
              id: "conn-2",
              app: "code",
              host: "registry.example.org",
              route: "direct",
              downBps: 3_400,
              upBps: 820,
              start: demoTime(),
            },
          ],
        }),
      clear: () => Promise.resolve(),
    },
    tray: {
      report: () => Promise.resolve(),
      takePendingNavigate: () => Promise.resolve(null),
    },
    update: {
      check: () => Promise.resolve({ status: "uptodate" as const }),
      openReleases: () => Promise.resolve(),
      pending: () => Promise.resolve(null),
      skip: () => Promise.resolve(),
      getAutoCheck: () => Promise.resolve(false),
      setAutoCheck: (enabled: boolean) => Promise.resolve(enabled),
    },
  };
}

export function installBrowserBridge(): void {
  if (typeof window === "undefined") return;
  const target = window as unknown as { itg?: unknown };
  if (target.itg) return;
  target.itg = createApi();
}

installBrowserBridge();
