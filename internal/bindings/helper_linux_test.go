//go:build linux

package bindings

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"
)

func putFakeBinary(t *testing.T, dir, name string) string {
	t.Helper()
	path := filepath.Join(dir, name)
	if err := os.WriteFile(path, []byte("#!/bin/sh\nexit 0\n"), 0o755); err != nil {
		t.Fatal(err)
	}
	return path
}

func TestElevationCommandPrefersPkexec(t *testing.T) {
	dir := t.TempDir()
	putFakeBinary(t, dir, "pkexec")
	putFakeBinary(t, dir, "sudo")
	t.Setenv("PATH", dir)

	name, args, err := elevationCommand("pkexec", []string{"install"})
	if err != nil {
		t.Fatal(err)
	}
	if filepath.Base(name) != "pkexec" {
		t.Fatalf("name = %q, want pkexec", name)
	}
	if want := []string{"install"}; !reflect.DeepEqual(args, want) {
		t.Fatalf("args = %v, want %v", args, want)
	}
}

func TestElevationCommandFallsBackToNonInteractiveSudo(t *testing.T) {
	dir := t.TempDir()
	sudo := putFakeBinary(t, dir, "sudo")
	t.Setenv("PATH", dir)

	name, args, err := elevationCommand("pkexec", []string{"/tmp/itgray-helper", "install", "--uid", "1000"})
	if err != nil {
		t.Fatal(err)
	}
	if name != sudo {
		t.Fatalf("name = %q, want sudo path %q", name, sudo)
	}
	want := []string{"-n", "/tmp/itgray-helper", "install", "--uid", "1000"}
	if !reflect.DeepEqual(args, want) {
		t.Fatalf("args = %v, want %v", args, want)
	}
}

func TestElevationCommandReportsMissingElevationTools(t *testing.T) {
	t.Setenv("PATH", t.TempDir())
	if _, _, err := elevationCommand("pkexec", []string{"install"}); err == nil {
		t.Fatal("expected an error when neither pkexec nor sudo exists")
	}
}
