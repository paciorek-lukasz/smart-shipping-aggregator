package utils

import (
	"fmt"
	"math/rand"
	"time"
)

type DeliveryPromise struct {
	Earliest string
	Latest   string
}

func CalculateDeliveryPromise() DeliveryPromise {
	daysToAdd := rand.Intn(4) + 1

	var earliest, latest string
	earliest = time.Now().AddDate(0, 0, daysToAdd).Format("2006-01-02")
	latest = time.Now().AddDate(0, 0, daysToAdd).Format("2006-01-02")
	if daysToAdd%2 == 0 {
		latest = time.Now().AddDate(0, 0, daysToAdd+1).Format("2006-01-02")
	}

	return DeliveryPromise{
		Earliest: fmt.Sprintf("%sT12:00:00Z", earliest),
		Latest:   fmt.Sprintf("%sT14:00:00Z", latest),
	}
}
