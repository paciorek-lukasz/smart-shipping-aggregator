export function Legend() {

    let steps: {id: string; stepClassName: string; circle: number; label: string}[] = [
        {
            id: "first-step",
            stepClassName: "step active",
            circle: 1,
            label: "Delivery type",
        },
        {
            id: "second-step",
            stepClassName: "step",
            circle: 2,
            label: "Sender",
        },
        {
            id: "third-step",
            stepClassName: "step",
            circle: 3,
            label: "Recipient",
        },
        {
            id: "fourth-step",
            stepClassName: "step",
            circle: 4,
            label: "Summary",
        },
    ];

    let listItems = steps.map((item: {id: string; stepClassName: string; circle: number; label: string}) =>
        <li id={item.id} className={item.stepClassName}>
             <div className="circle">{item.circle}</div>
            <span className="label">{item.label}</span>
        </li>
    )

    return (
        <div id="legend">
            <ul className="stepper">{listItems}</ul>
        </div>
    )
}