export const homeDelivery = "DELIVERY_TYPE_HOME_DELIVERY"
export const pickupDelivery = "DELIVERY_TYPE_PICKUP"

export function collectFormData(prefix: string) {
    const getValue = (id: string) => (document.getElementById(`${id}`) as HTMLInputElement).value


    return {
        name: getValue(`${prefix}-name`),
        address: getValue(`${prefix}-address`),
        postalCode: getValue(`${prefix}-postal-code`),
        city: getValue(`${prefix}-city`),
        country: getValue(`${prefix}-country`),
        phone: getValue(`${prefix}-phone`),
        email: getValue(`${prefix}-email`),
    }
}

export function CreateSummary({data, prefix}) {
    return (
        <div id={`${prefix}-summary`} className='summary'>
            <div className="summary-data-name">
                <h4>{prefix}</h4>
                <p><strong>Name:</strong> {data.name}</p>
            </div>
            <div className="clearfix summary-parent">
                <div className="summary-data-address">
                    <p><strong>Address:</strong> {data.address}</p>
                </div>
                <div className="summary-data-address">
                    <p><strong>Postal code:</strong> {data.postalCode}</p>
                </div>
            </div>
            <div className="clearfix summary-parent">
                <div className="summary-data-city">
                    <p><strong>City:</strong> {data.city}</p>
                </div>
                <div className="summary-data-city">
                    <p><strong>Country:</strong> {data.country}</p>
                </div>
            </div>
            <div className="clearfix summary-parent">
                <div className="summary-data-phone">
                    <p><strong>Phone:</strong> {data.phone}</p>
                </div>
                <div className="summary-data-phone">
                    <p><strong>Email:</strong> {data.email}</p>
                </div>
            </div>
        </div>
    )
}