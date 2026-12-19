package rpc

import (
	"google.golang.org/grpc"
	"google.golang.org/grpc/health"
	healthpb "google.golang.org/grpc/health/grpc_health_v1"
)

// RegisterHealth adds the standard gRPC health service to the server, reporting SERVING. Call
// Shutdown on the result before stopping the server to report NOT_SERVING while calls finish.
func RegisterHealth(grpcServer *grpc.Server) *health.Server {
	healthServer := health.NewServer()
	healthpb.RegisterHealthServer(grpcServer, healthServer)
	healthServer.SetServingStatus("", healthpb.HealthCheckResponse_SERVING)
	return healthServer
}
