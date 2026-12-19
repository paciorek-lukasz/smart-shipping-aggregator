package http

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHealthRoutes_AnswerOKToGet(t *testing.T) {
	mux := http.NewServeMux()
	RegisterHealthRoutes(mux)

	for _, path := range []string{"/healthz", "/readyz"} {
		req := httptest.NewRequest(http.MethodGet, path, nil)
		rw := httptest.NewRecorder()

		mux.ServeHTTP(rw, req)

		if rw.Code != http.StatusOK {
			t.Errorf("%s: expected status %d, got %d", path, http.StatusOK, rw.Code)
		}
		if rw.Body.Len() != 0 {
			t.Errorf("%s: expected an empty body, got %q", path, rw.Body.String())
		}
	}
}

func TestHealthRoutes_RejectOtherMethods(t *testing.T) {
	mux := http.NewServeMux()
	RegisterHealthRoutes(mux)

	for _, path := range []string{"/healthz", "/readyz"} {
		req := httptest.NewRequest(http.MethodPost, path, nil)
		rw := httptest.NewRecorder()

		mux.ServeHTTP(rw, req)

		if rw.Code != http.StatusMethodNotAllowed {
			t.Errorf("%s: expected status %d, got %d", path, http.StatusMethodNotAllowed, rw.Code)
		}
	}
}
