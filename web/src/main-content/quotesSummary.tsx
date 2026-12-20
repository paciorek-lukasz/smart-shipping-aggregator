import { useState } from 'react';

import {CreateSummary, homeDelivery, pickupDelivery} from "../utils/utils";
import {DisplayLocations} from "./locations"

export function QuotesSummary({senderData, recipientData, quotes, error, loading}) {
    if (loading && !quotes && !error) {
        return (
            <div id='results' className='results-loading'>
                <div id='loading'>Loading results...</div>
            </div>
        )
    }

    if (!loading && error) {}

    if (!loading && quotes) {
        return (
            <div id='results'>
                <PrepareSummary senderData={senderData} recipientData={recipientData} />
                <PrepareQuotes quotes={quotes} />
            </div>
        )
    }

    return null
}

function PrepareSummary({senderData, recipientData}) {
    return (
        <div id='summary' className='clearfix'>
            <CreateSummary data={senderData} prefix={'Sender:'} />
            <CreateSummary data={recipientData} prefix={'Recipient:'} />
        </div>
    )
}

function PrepareQuotes({quotes}) {
    const [selectedCardIndex, setSelectedCardIndex] = useState(0);
    const [dialogQuoteIndex, setDialogQuoteIndex] = useState<number | null>(null);
    const [selectedPickupPoints, setSelectedPickupPoints] = useState<Record<number, number>>({});

    return (
        <div id='quotes'>
            <h2>Delivery options:</h2>
            {quotes.options.map((option, index) => {
                const selectedIdx = selectedPickupPoints[index] ?? 0;

                return (
                    <div className={`quote-card${selectedCardIndex === index ? ' selected' : ''}`} key={index} onClick={() => setSelectedCardIndex(index)}>
                        <h3>{option.carrier_product[0].toUpperCase() + option.carrier_product.slice(1)}</h3>
                        <p className="price">{(option.price / 100).toFixed(2)} {option.currency}</p>
                        <p className="delivery">
                            Delivery type: {option.delivery_type === homeDelivery ? "Home delivery" : "Pickup delivery"}
                        </p>
                        <p className="delivery">
                            Delivery between: {option.delivery_timeslots[0].start.substring(0, 10)} - {option.delivery_timeslots[0].end.substring(0, 10)}
                        </p>
                        {option.delivery_type === pickupDelivery && option.pickup_point && (
                            <div className="pickup-locations" onClick={() => setDialogQuoteIndex(index)}>
                                <p className="pickup-title">Pickup locations:</p>
                                <div className="pickup-location">
                                    <p>{option.pickup_point[selectedIdx].name}</p>
                                    <p>{option.pickup_point[selectedIdx].address.address}, {option.pickup_point[selectedIdx].address.city}</p>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}

            {dialogQuoteIndex !== null && quotes.options[dialogQuoteIndex].pickup_point && (
                <DisplayLocations
                    onClose={(pickupIdx: number) => {
                        if (pickupIdx >= 0) {
                            setSelectedPickupPoints(prev => ({ ...prev, [dialogQuoteIndex]: pickupIdx }));
                        }
                        setDialogQuoteIndex(null);
                    }}
                    option={quotes.options[dialogQuoteIndex]}
                />
            )}
        </div>
    )
}