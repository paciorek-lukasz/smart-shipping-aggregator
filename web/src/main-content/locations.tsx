import { useRef, useEffect, useState } from 'react';

type PickupPoint = {
    name: string;
    address: { address: string; city: string };
};

export function DisplayLocations({ onClose, option }: {
    onClose: (selectedIdx: number) => void;
    option: { pickup_point: PickupPoint[] };
}) {
    const ref = useRef<HTMLDialogElement>(null);
    const [selectedIdx, setSelectedIdx] = useState(0);

    useEffect(() => {
        ref.current?.showModal();
    }, []);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
        if (e.target === ref.current) {
            ref.current?.close();
            onClose(-1);
        }
    };

    const point = option.pickup_point[selectedIdx];
    const address = point.address;

    const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(address.address + ', ' + address.city + ', Poland')}&output=embed&z=15`;

    return (
        <dialog ref={ref} onClose={() => onClose(-1)} onClick={handleBackdropClick}>
            <div className="pickup-locations-modal">
                <div className="pickup-left">
                    <div className="pickup-list">
                        {option.pickup_point.map((point, index) => (
                            <div
                                key={index}
                                className={`pickup-point${selectedIdx === index ? ' selected' : ''}`}
                                onClick={() => setSelectedIdx(index)}
                            >
                                <p className="pickup-point-name"><strong>{point.name}</strong></p>
                                <p className="pickup-point-address">{point.address.address}, {point.address.city}</p>
                            </div>
                        ))}
                    </div>
                    <button
                        className="pickup-select-btn"
                        onClick={() => { ref.current?.close(); onClose(selectedIdx); }}>
                        Select
                    </button>
                </div>
                <div className="pickup-map">
                    <iframe
                        width="100%"
                        height="100%"
                        style={{ border: 0, borderRadius: 10 }}
                        loading="lazy"
                        src={mapSrc}
                        title={`Map for ${point.name}`}
                    />
                    <div className="pickup-map-info">
                        <p><strong>{point.name}</strong></p>
                        <p>{address.address}, {address.city}</p>
                    </div>
                </div>
            </div>
        </dialog>
    );
}