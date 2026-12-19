package http

import "net/http"

const (
	livenessPath  = "/healthz"
	readinessPath = "/readyz"
)

// RegisterHealthRoutes adds the liveness and readiness routes to the mux. Both answer 200 with an
// empty body: the server does not start without providers, so a process that answers is ready.
func RegisterHealthRoutes(mux *http.ServeMux) {
	mux.HandleFunc("GET "+livenessPath, answerHealthy)
	mux.HandleFunc("GET "+readinessPath, answerHealthy)
}

func answerHealthy(writer http.ResponseWriter, _ *http.Request) {
	writer.WriteHeader(http.StatusOK)
}
