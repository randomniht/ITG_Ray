#!/usr/bin/env bash
sudo systemctl stop itgray-helper; sudo pkill -9 -f '(/cmd/[i]tgray-electron/|/usr/local/lib/[i]tgray/itgray-helper)'
sudo /mnt/c/my/ITG_Ray/cmd/itgray-electron/dist-bridge/itgray-helper install --uid 1000 && sudo systemctl restart itgray-helper
exec bash /mnt/c/my/ITG_Ray/scripts/run-electron-wsl.sh
