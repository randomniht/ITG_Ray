<div align="center">

<img src="docs/screenshots/logo.png" width="112" alt="ITG Ray logo" />

# ITG Ray

**A fast, modern VLESS VPN client for Linux & Windows.**

Built on [sing-box](https://github.com/SagerNet/sing-box) and [Xray-core](https://github.com/XTLS/Xray-core), wrapped in a clean Electron UI — with a privileged helper so the GUI never runs as root.

[![License](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20Windows-8a63d2)](https://github.com/IvanTopGaming/ITG_Ray/releases)
[![Release](https://img.shields.io/badge/release-v0.2.0--beta.1-f59e0b)](https://github.com/IvanTopGaming/ITG_Ray/releases)
[![CI](https://github.com/IvanTopGaming/ITG_Ray/actions/workflows/ci.yml/badge.svg)](https://github.com/IvanTopGaming/ITG_Ray/actions/workflows/ci.yml)

**English** · [Русский](README.ru.md)

<img src="docs/screenshots/main.png" width="840" alt="ITG Ray dashboard" />

</div>

## ✨ Features

| | |
| --- | --- |
| 🌐 **VLESS + subscriptions** | Add servers via `vless://` links or subscription URLs, with auto-refresh. |
| 🛡️ **TUN mode** | System-wide tunneling through a virtual interface with FakeIP DNS. |
| 🧩 **System proxy mode** | Lighter alternative that just sets the OS proxy. |
| 🧭 **Routing rules** | Drag-and-drop editor — domains, IPs, GeoIP/Geosite, apps → proxy / direct / block, or through a specific server. |
| 🔀 **Routing modes** | Switch "By rules" / "All via proxy" / "All direct" instantly, from the app or the tray, without reconnecting. |
| 📦 **Provider rules** | A subscription can ship its own routing rules; they stay below yours and only use that subscription's servers. |
| 🔌 **Local inbounds** | SOCKS `127.0.0.1:1080` and HTTP `127.0.0.1:8888` stay reachable even in TUN. |
| 📊 **Statistics** | Traffic by app, rule and route for today / 7 / 30 days, plus live connections with one-click rules. Only aggregates are stored. |
| 🔎 **Observability** | Live core logs, latency probing, and notifications when the helper or the app needs an update. |
| 🗂️ **Tray control** | Connect, pick a server, switch mode and update subscriptions straight from the tray. |
| 🔒 **Privilege-separated** | A root helper owns the tunnel; the GUI talks to it over a local API. |
| 🌍 **Bilingual UI** | English and Russian. |

## 🖼️ Screenshots

<div align="center">

| Servers | Routing rules |
| :---: | :---: |
| <img src="docs/screenshots/servers.png" width="420" alt="Servers" /> | <img src="docs/screenshots/routing.png" width="420" alt="Routing rules" /> |

| Statistics |
| :---: |
| <img src="docs/screenshots/stats.png" width="840" alt="Statistics" /> |

</div>

<sub>Screenshots use demo servers — real endpoints are not shown.</sub>

## 📦 Install

### 🐧 Linux

- **Arch Linux (AUR)**
  ```bash
  yay -S itgray-bin
  sudo systemctl enable --now itgray-helper.service
  ```
- **AppImage** — grab `ITGRay-<version>.AppImage` from the
  [Releases](https://github.com/IvanTopGaming/ITG_Ray/releases) page, make it
  executable and run. TUN mode needs the bundled helper as a systemd service —
  the AUR / tarball install is recommended for TUN.

### 🪟 Windows

Download and run `ITGRay-Setup-<version>.exe` from the
[Releases](https://github.com/IvanTopGaming/ITG_Ray/releases) page. The installer
ships the helper and the Wintun driver. On first launch ITG Ray offers to install
the helper service (one UAC prompt), and after an app update it offers to update
the helper the same way.

## 🔨 Build from source

> Prerequisites: **Go 1.27+**, **Node 22+**, npm. Cross-building the Windows
> installer additionally requires **wine**.

```bash
git clone https://github.com/IvanTopGaming/ITG_Ray
cd ITG_Ray
(cd cmd/itgray-electron && npm ci && cd frontend && npm ci)
bash scripts/build-linux.sh     # AppImage + binaries in dist/
bash scripts/build-windows.sh   # NSIS installer (cross-compiled from Linux)
```

### Browser-only UI

Electron, the bridge and the privileged helper are not needed to preview the
interface: browser mode stubs `window.itg` with demo data and listens on all
interfaces.

```bash
cd cmd/itgray-electron
npm run dev:browser
```

Open `http://localhost:34115` (or `http://<host-ip>:34115` from another device).
Actions such as connecting a server are simulated — a real tunnel still
requires the bridge and helper.

### Electron on WSL

WSLg already provides an X server (`DISPLAY=:0`), so a separate Xvfb is not
needed. Electron's system libraries are unpacked locally (no root required)
into `$ITGRAY_LIBS_BASE`, defaulting to `/tmp/opencode/electron-libs`.

```bash
cd cmd/itgray-electron
npm run dev:wsl
```

The script builds main/preload/bridge if needed, starts Vite on `34115` and
opens a real Electron window backed by the live bridge. TUN mode additionally
needs the privileged `itgray-helper` service. If `pkexec` is missing in WSL,
the helper install button shows the exact terminal command instead; no need to
press it again when the service is already active. The script also disables
Electron's GPU process (`--disable-gpu`), since WSLg/DirectX can crash it and
take down the whole app.

## 🏗️ Architecture

```
┌──────────────┐   IPC    ┌──────────┐  HTTP/unix   ┌─────────────────────────┐
│  Electron UI │ ───────▶ │  bridge  │ ───────────▶ │  itgray-helper (root)   │
└──────────────┘          └──────────┘              │  systemd / win service  │
                                                    └───────────┬─────────────┘
                                                                │ spawns
                                                        sing-box / xray
```

The helper owns everything privileged (TUN interface, routes, DNS). The GUI talks
to it through a local API and can restart independently — **an active tunnel
survives GUI restarts**.

## 📄 License

[GPL-3.0](LICENSE) © IvanTopGaming. Bundled third-party components are listed in
[docs/THIRD_PARTY.md](docs/THIRD_PARTY.md).
