package config

import (
	"testing"

	"github.com/kelseyhightower/envconfig"
)

func TestEnvConfig_ListenAddressesDefaultToPortsThatDoNotClashWithBoardGamePicker(t *testing.T) {
	var cfg EnvConfig

	if err := envconfig.Process("smart-shipping-aggregator", &cfg); err != nil {
		t.Fatalf("Process: %v", err)
	}

	if cfg.GrpcAddr != ":50055" {
		t.Errorf("expected the gRPC address :50055, got %q", cfg.GrpcAddr)
	}
	if cfg.HttpAddr != ":8090" {
		t.Errorf("expected the HTTP address :8090, got %q", cfg.HttpAddr)
	}
}

func TestEnvConfig_ListenAddressesCanBeChanged(t *testing.T) {
	t.Setenv("GRPC_ADDR", "127.0.0.1:6000")
	t.Setenv("HTTP_ADDR", "127.0.0.1:6001")
	var cfg EnvConfig

	if err := envconfig.Process("smart-shipping-aggregator", &cfg); err != nil {
		t.Fatalf("Process: %v", err)
	}

	if cfg.GrpcAddr != "127.0.0.1:6000" || cfg.HttpAddr != "127.0.0.1:6001" {
		t.Errorf("unexpected addresses: %q, %q", cfg.GrpcAddr, cfg.HttpAddr)
	}
}
