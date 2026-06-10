package client

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math/rand"
	"net/http"
	"time"

	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/domain"
	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/resilience"
)

type Client struct {
	baseUrl     string
	name        string
	cb          *resilience.CircuitBreaker
	failureRate float64
	minDelay    time.Duration
	maxDelay    time.Duration
}

func New(cb *resilience.CircuitBreaker, baseURL string, failureRate float64, minDelay, maxDelay time.Duration) *Client {
	return &Client{
		name:        "Fedex",
		cb:          cb,
		baseUrl:     baseURL,
		failureRate: failureRate,
		minDelay:    minDelay,
		maxDelay:    maxDelay,
	}
}

func (c *Client) simulateApiCall(ctx context.Context, req *http.Request, deliveryType domain.DeliveryType) ([]byte, error) {
	delay := c.minDelay + time.Duration(rand.Intn(int(c.maxDelay-c.minDelay)))

	select {
	case <-time.After(delay):
	case <-ctx.Done():
		return []byte{}, ctx.Err()
	}

	if rand.Float64() < c.failureRate {
		return []byte{}, errors.New("internal server error (500)")
	}

	var respBytes []byte
	var err error
	if deliveryType == domain.DELIVERY_TYPE_HOME_DELIVERY {
		respBytes, err = json.Marshal(&FedexHomeApiResponse{
			EstimatedPickup:   "2026-04-10T14:00:00Z",
			EstimatedDelivery: "2026-04-13T17:00:00Z",
			NetAmount:         1999,
			CurrencyCode:      "PLN",
		})
	} else {
		respBytes, err = json.Marshal(&FedexPickupApiResponse{
			EstimatedPickup:   "2026-04-09T11:00:00Z",
			EstimatedDelivery: "2026-04-11T19:00:00Z",
			NetAmount:         1299,
			CurrencyCode:      "PLN",
			Droppoints:        mockLocations(rand.Intn(10)),
		})
	}
	if err != nil {
		return nil, fmt.Errorf("failed to parse response mock: %w", err)
	}

	return respBytes, nil
}
