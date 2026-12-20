import * as React from "react";

import {collectFormData} from "../utils/utils";

export function RecipientFormContainer({onRecipientReady}) {
    return (
        <div id="recipient-form-container" hidden>
            <h3 className="parties-h3">Recipient information</h3>
            <RecipientForm onRecipientReady={onRecipientReady} />
        </div>
    )
}

function RecipientForm({onRecipientReady}) {
    return (
        <form id="recipient-form" name="recipient-form">

            <div className="form-container">
                <RecipientNameContainer />
                <RecipientAddressContainer />
                <RecipientContactContainer />
            </div>

            <button className="button" id="recipient-button" type="button" onClick={(e) => handleRecipientButtonClick(e, onRecipientReady)}>Get Quotes</button>
        </form>
    )
}

function RecipientNameContainer() {
    return (
        <div className="recipient-name-div clearfix">
            <div className="recipient-small-div-double">
                <label htmlFor="recipient-name">Name:</label>
                <input type="text" id="recipient-name" name="recipient-name"/>
            </div>
            <div className="recipient-small-div-double">
                <label htmlFor="recipient-address">Address:</label>
                <input type="text" id="recipient-address" name="recipient-address"/>
            </div>
        </div>
    )
}

function RecipientAddressContainer() {
    return (
        <div className="recipient-address-div clearfix">
            <div className="recipient-small-div-triple">
                <label htmlFor="recipient-postal-code">Postal code:</label>
                <input type="text" id="recipient-postal-code" name="recipient-postal-code"/>
            </div>
            <div className="recipient-small-div-triple">
                <label htmlFor="recipient-city">City:</label>
                <input type="recipient-city" id="recipient-city" name="recipient-city"/>
            </div>
            <div className="recipient-small-div-triple">
                <label htmlFor="recipient-country">Country:</label>
                <select id="recipient-country" name="recipient-country">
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

function RecipientContactContainer() {
    return (
        <div className="recipient-contact-div clearfix">
            <div className="recipient-small-div-double">
                <label htmlFor="recipient-phone">Phone:</label>
                <input type="recipient-phone" id="recipient-phone" name="recipient-phone"/>
            </div>
            <div className="recipient-small-div-double">
                <label htmlFor="recipient-email">Email:</label>
                <input type="recipient-email" id="recipient-email" name="recipient-email"/>
            </div>
        </div>
    )
}

function handleRecipientButtonClick(e: React.MouseEvent<HTMLButtonElement>, onRecipientReady) {
    e.preventDefault()

    const recipientForm = document.getElementById('recipient-form-container')
    recipientForm.style.display = 'none'

    const fourthStep = document.getElementById('fourth-step')
    fourthStep.classList.add('active')

    onRecipientReady(collectFormData('recipient'))
}