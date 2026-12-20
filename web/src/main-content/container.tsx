import {useState, useEffect} from "react";

import {Slider} from "./slider";
import {SenderFormContainer} from "./senderForm";
import {RecipientFormContainer} from "./recipientForm";
import {QuotesSummary} from "./quotesSummary";
import {homeDelivery, pickupDelivery} from "../utils/utils"

export function Container() {
    const [senderData, setSenderData] = useState(null);
    const [recipientData, setRecipientData] = useState(null);
    const [quotes, setQuotes] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (senderData && recipientData) {
            setLoading(true)
            fetchQuotes(senderData, recipientData).then(data => {
                setQuotes(data)
                setLoading(false)
            })
                .catch(err => {
                    setError(err)
                    setLoading(false)
                })

        }
    }, [senderData, recipientData]);

    return (
        <div id="container">
            <Slider />
            <SenderFormContainer onSenderReady={setSenderData} />
            <RecipientFormContainer onRecipientReady={setRecipientData} />
            <QuotesSummary senderData={senderData} recipientData={recipientData} quotes={quotes} error={error} loading={loading} />
        </div>
    )
}

async function fetchQuotes(senderData, recipientData) {
    const slider = document.getElementById('delivery-slider')
    const thumb = slider.querySelector<HTMLElement>('.thumb')

    try {
        const sliderValue = thumb.dataset.value
        let deliveryType = sliderValue == "0" ? homeDelivery : pickupDelivery

        const response = await fetch('http://localhost:8090/api/quotes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sender: {
                    name: senderData.name,
                    address: {
                        address: senderData.address,
                        postal_code: senderData.postalCode,
                        city: senderData.city,
                        country: senderData.country
                    },
                    phone: senderData.phone,
                    email: senderData.email
                },
                recipient: {
                    name: recipientData.name,
                    address: {
                        address: recipientData.address,
                        postal_code: recipientData.postalCode,
                        city: recipientData.city,
                        country: recipientData.country
                    },
                    phone: recipientData.phone,
                    email: recipientData.email
                },
                delivery_type: deliveryType
            })
        })

        if (!response.ok) {
            throw new Error('Network response was not ok')
        }

        return await response.json()

    } catch (error) {
        throw error
    }
}