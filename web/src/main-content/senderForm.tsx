import * as React from "react";

import {collectFormData} from "../utils/utils";

export function SenderFormContainer({onSenderReady}) {
    return (
        <div id="sender-form-container" hidden>
            <h3 className="parties-h3">Sender information</h3>
            <SenderForm onSenderReady={onSenderReady} />
        </div>
    )
}

function SenderForm({onSenderReady}) {
    return (
        <form id="sender-form" name="sender-form">

            <div className="form-container">
                <SenderNameContainer />
                <SenderAddressContainer />
                <SenderContactContainer />
            </div>

            <button className="button" id="sender-button" type="button" onClick={(e) => handleSenderButtonClick(e, onSenderReady)}>Next</button>
        </form>
    )
}

function SenderNameContainer() {
    return (
        <div className="sender-name-div clearfix">
            <div className="sender-small-div-double">
                <label htmlFor="sender-name">Name:</label>
                <input type="text" id="sender-name" name="sender-name"/>
            </div>
            <div className="sender-small-div-double">
                <label htmlFor="sender-address">Address:</label>
                <input type="text" id="sender-address" name="sender-address"/>
            </div>
        </div>
    )
}

function SenderAddressContainer() {
    return (
        <div className="sender-addres-div clearfix">
            <div className="sender-small-div-triple">
                <label htmlFor="sender-postal-code">Postal code:</label>
                <input type="text" id="sender-postal-code" name="sender-postal-code"/>
            </div>
            <div className="sender-small-div-triple">
                <label htmlFor="sender-city">City:</label>
                <input type="sender-city" id="sender-city" name="sender-city"/>
            </div>
            <div className="sender-small-div-triple">
                <label htmlFor="sender-country">Country:</label>
                <select id="sender-country" name="sender-country">
                    <option value="PL">Poland</option>
                    <option value="DE">Germany</option>
                    <option value="CZ">Czech Republic</option>
                    <option value="UK">United Kingdom</option>
                    <option value="FR">France</option>
                </select>
            </div>
        </div>
    )
}

function SenderContactContainer() {
    return (
        <div className="sender-contact-div clearfix">
            <div className="sender-small-div-double">
                <label htmlFor="sender-phone">Phone:</label>
                <input type="sender-phone" id="sender-phone" name="sender-phone"/>
            </div>
            <div className="sender-small-div-double">
                <label htmlFor="sender-email">Email:</label>
                <input type="sender-email" id="sender-email" name="sender-email"/>
            </div>
        </div>
    )
}

function handleSenderButtonClick(e: React.MouseEvent<HTMLButtonElement>, onSenderReady) {
    e.preventDefault()

    const senderForm = document.getElementById('sender-form-container')
    senderForm.style.display = 'none'

    const recipientForm = document.getElementById('recipient-form-container')
    recipientForm.style.display = 'block'

    const thirdStep = document.getElementById('third-step')
    thirdStep.classList.add('active')

    onSenderReady(collectFormData('sender'))
}