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
	"github.com/paciorek-lukasz/smart-shipping-aggregator/internal/utils"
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
		name:        "UPS",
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

	deliveryPromise := utils.CalculateDeliveryPromise()

	var respBytes []byte
	var err error
	if deliveryType == domain.DELIVERY_TYPE_HOME_DELIVERY {
		respBytes, err = json.Marshal(&UpsHomeApiResponse{
			AvailableFrom: deliveryPromise.Earliest,
			AvailableTo:   deliveryPromise.Latest,
			FeeAmount:     1499,
			FeeCurrency:   "PLN",
		})
	} else {
		respBytes, err = json.Marshal(&UpsPickupApiResponse{
			AvailableFrom: deliveryPromise.Earliest,
			AvailableTo:   deliveryPromise.Latest,
			FeeAmount:     999,
			FeeCurrency:   "PLN",
			DropPoints:    mockLocations(rand.Intn(10)),
		})
	}
	if err != nil {
		return nil, fmt.Errorf("failed to parse response mock: %w", err)
	}

	return respBytes, nil
}
