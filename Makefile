MODULE := $(shell go list -m)

PROTO_DIR := api
OUT_DIR := .

PROTO_FILES := $(shell find $(PROTO_DIR) -name "*.proto")

.PHONY: all generate clean help install-deps start stop status logs web-dev k8s-build k8s-up k8s-down k8s-forward k8s-publish k8s-vps-apply

all: generate

## start:        everything with one command - the API and the web page in Docker (page on port 5173, API on port 8090)
start:
	docker compose up -d --build --wait
	@echo "✅ Ready: the app is at http://localhost:5173, the API at http://localhost:8090 (gRPC on localhost:50055)."
	@echo "   Stop it with 'make stop'; 'make logs' follows the output."

## stop:         stop and remove the containers
stop:
	docker compose down

## status:       show the state of the containers
status:
	docker compose ps

## logs:         follow the output of the API and the web page
logs:
	docker compose logs -f

K8S_NAMESPACE := shipping

## k8s-build:    build the API and web images for the local cluster
k8s-build:
	docker build --provenance=false -t shipping/api:dev .
	docker build --provenance=false -t shipping/web:dev web

## k8s-up:       build the images and deploy to the local cluster (namespace shipping); then 'make k8s-forward'
k8s-up: k8s-build
	kubectl apply -f deploy/k8s/local/namespace.yaml
	./deploy/k8s/apply-with-content-tags.sh deploy/k8s/local shipping/api:dev shipping/web:dev
	kubectl -n $(K8S_NAMESPACE) rollout status deployment/api deployment/web --timeout=120s
	@echo "✅ Deployed. Open it with 'make k8s-forward' (http://localhost:5173)."

## k8s-forward:  reach the page of the local cluster on port 5173 (stop with Ctrl-C)
k8s-forward:
	kubectl -n $(K8S_NAMESPACE) port-forward svc/web 5173:8080

## k8s-down:     delete the namespace from the local cluster
k8s-down:
	kubectl delete namespace $(K8S_NAMESPACE) --ignore-not-found

## k8s-publish:  build the images for linux/amd64 and push them to ghcr.io (REGISTRY=<github account> TAG=<tag>)
k8s-publish:
	@test -n "$(REGISTRY)" -a -n "$(TAG)" || { echo "usage: make k8s-publish REGISTRY=<github account> TAG=<tag>"; exit 1; }
	./deploy/k8s/publish-images.sh $(REGISTRY) $(TAG)

## k8s-vps-apply: deploy to the server cluster of the current kubectl context (REGISTRY=<account> TAG=<tag> HOST=<shipping.example.com>), see deploy/k8s/vps/README.md
k8s-vps-apply:
	@test -n "$(REGISTRY)" -a -n "$(TAG)" -a -n "$(HOST)" || { echo "usage: make k8s-vps-apply REGISTRY=<github account> TAG=<tag> HOST=<shipping.example.com>"; exit 1; }
	kubectl apply -f deploy/k8s/vps/namespace.yaml
	kubectl kustomize deploy/k8s/vps | sed -e 's|ghcr.io/REGISTRY/|ghcr.io/$(REGISTRY)/|g' -e 's|:TAG$$|:$(TAG)|' -e 's|SHIPPING_HOST|$(HOST)|g' | kubectl apply -f -

## web-dev:      frontend with hot reload on port 5173 (stop 'make start' first and run the API with go run ./cmd/server)
web-dev:
	cd web && npm install && npm run dev

generate:
	protoc --go_out=$(OUT_DIR) --go_opt=paths=source_relative \
	       --go-grpc_out=$(OUT_DIR) --go-grpc_opt=paths=source_relative \
	       $(PROTO_FILES)
	@echo "✅ Kod wygenerowany pomyślnie!"

install-deps:
	go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
	go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
	@echo "✅ Wtyczki zainstalowane. Upewnij się, że $(shell go env GOPATH)/bin jest w Twoim PATH."

clean:
	find . -name "*.pb.go" -type f -delete
	@echo "🗑️ Wygenerowane pliki usunięte."

help:
	@echo "Dostępne komendy:"
	@sed -n 's/^##//p' $(MAKEFILE_LIST) | column -t -s ':' |  sed -e 's/^/ /'