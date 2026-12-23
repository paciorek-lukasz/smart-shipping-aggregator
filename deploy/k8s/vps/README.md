# Smart Shipping Aggregator on a k3s server

The API and the web page in the namespace `shipping`, behind Traefik with a Let's Encrypt certificate.
The cluster itself (k3s, cert-manager, the `letsencrypt` issuer) is set up once, see
`website-dashboard/deploy/k8s/README.md`.

## 1. Images

```bash
docker login ghcr.io                                    # a token that may write packages
make k8s-publish REGISTRY=<github account> TAG=<tag>   # builds for linux/amd64, pushes shipping-api and shipping-web
```

Make both packages public in GitHub, or the server cannot pull them without a pull secret.

## 2. Secret with the carrier settings (once)

The API reads its settings (`ENABLE_*`, `*_BASE_URL`, `*_API_KEY`, timeouts) from the environment. On the
cluster they come from the Secret `shipping-config`, never from the image or the repository:

```bash
kubectl apply -f deploy/k8s/vps/namespace.yaml
# the demo values work as they are (the carriers are mocked); with real integrations put real keys in your own file
kubectl -n shipping create secret generic shipping-config --from-env-file=cmd/server/.env
```

## 3. Deploy

```bash
make k8s-vps-apply REGISTRY=<github account> TAG=<tag> HOST=shipping.example.com
kubectl -n shipping rollout status deployment/api deployment/web
kubectl -n shipping get certificate        # Ready when the certificate was issued
```

After changing the Secret, restart the API: `kubectl -n shipping rollout restart deployment/api`.

## Locally

`make start` runs the same two containers with Docker Compose. `make k8s-up` deploys the manifests of
`deploy/k8s/local` to a local cluster (Docker Desktop's Kubernetes) and `make k8s-forward` opens the page on
port 5173; `make k8s-down` removes them.

## Memory

Measured: the API about 5 MiB idle and 12 MiB after 200 quote requests, the nginx of the page about 6 MiB.
The pods ask for 16 Mi each and are limited to 64 Mi (API) and 32 Mi (page).
