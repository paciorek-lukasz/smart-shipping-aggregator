package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadEnvFile_MissingFileIsNotAnError(t *testing.T) {
	if err := LoadEnvFile(filepath.Join(t.TempDir(), "missing.env")); err != nil {
		t.Fatalf("a missing file must be fine when the variables come from the environment, got %v", err)
	}
}

func TestLoadEnvFile_SetsVariablesFromTheFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "test.env")
	if err := os.WriteFile(path, []byte("ENVFILE_TEST_FROM_FILE=hello\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.Unsetenv("ENVFILE_TEST_FROM_FILE") })

	if err := LoadEnvFile(path); err != nil {
		t.Fatalf("LoadEnvFile: %v", err)
	}

	if got := os.Getenv("ENVFILE_TEST_FROM_FILE"); got != "hello" {
		t.Errorf("expected the value from the file, got %q", got)
	}
}

func TestLoadEnvFile_RealEnvironmentWinsOverTheFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "test.env")
	if err := os.WriteFile(path, []byte("ENVFILE_TEST_PRECEDENCE=from-file\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("ENVFILE_TEST_PRECEDENCE", "from-environment")

	if err := LoadEnvFile(path); err != nil {
		t.Fatalf("LoadEnvFile: %v", err)
	}

	if got := os.Getenv("ENVFILE_TEST_PRECEDENCE"); got != "from-environment" {
		t.Errorf("the environment must win over the file, got %q", got)
	}
}

func TestLoadEnvFile_ReportsAFileThatCannotBeParsed(t *testing.T) {
	path := filepath.Join(t.TempDir(), "broken.env")
	if err := os.WriteFile(path, []byte("this is =\n'unterminated\n"), 0o600); err != nil {
		t.Fatal(err)
	}

	if err := LoadEnvFile(path); err == nil {
		t.Fatal("expected an error for a file that cannot be parsed")
	}
}
