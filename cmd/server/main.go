package main

import (
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"

	pb "github.com/paciorek-lukasz/smart-shipping-aggregator/api/shipping"
	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/aggregator"
	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/config"
	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/provider"
	ihttp "github.com/paciorek-lukasz/smart-shipping-aggregator/internal/transport/http"
	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/transport/rpc"
)

const (
	appName = "smart-shipping-aggregator"
)

func main() {
	if err := godotenv.Load("cmd/server/.env"); err != nil {
		log.Fatalf("failed to load env config: %v", err)
	}

	var cfg config.EnvConfig

	if err := envconfig.Process(appName, &cfg); err != nil {
		log.Fatalf("failed to process env config: %v", err)
	}

	providers := provider.InitProviders(cfg)
	if len(providers) == 0 {
		log.Fatal("no providers initialized")
	}

	aggSvc := aggregator.NewService(providers, cfg.AggregatorTimeout)

	grpcHandler := rpc.NewGrpcServer(aggSvc)

	lis, err := net.Listen("tcp", cfg.GrpcAddr)
	if err != nil {
		log.Fatalf("failed to listen: %v", err)
	}

	s := grpc.NewServer()
	reflection.Register(s)
	healthServer := rpc.RegisterHealth(s)
	pb.RegisterShippingServiceServer(s, grpcHandler)

	go func() {
		log.Printf("Server listening at %v", lis.Addr())
		if err := s.Serve(lis); err != nil {
			log.Fatalf("failed to serve: %v", err)
		}
	}()

	httpServer := ihttp.NewHttpServer(aggSvc)
	mux := http.NewServeMux()
	mux.HandleFunc("/api/quotes", httpServer.GetQuotes)
	ihttp.RegisterHealthRoutes(mux)

	go func() {
		log.Printf("HTTP server listening on %s", cfg.HttpAddr)
		if err := http.ListenAndServe(cfg.HttpAddr, mux); err != nil {
			log.Fatalf("failed to serve HTTP: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	<-stop

	log.Println("Shutting down HTTP server gracefully...")
	mux = nil
	log.Println("HTTP server stopped")

	log.Println("Shutting down gRPC server gracefully...")
	healthServer.Shutdown() // report NOT_SERVING while in-flight calls finish
	s.GracefulStop()
	log.Println("Server stopped")
}
