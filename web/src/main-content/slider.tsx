export function Slider() {
    return (
        <div id="slider">
            <div className="custom-slider" id="delivery-slider">
                <div id="slider-header">
                    <p>Delivery type:</p>
                </div>
                <p>Choose the delivery type:</p>
                <div className="slider-labels">
            <span className="slider-label active" data-value="0" onClick={handleSliderClick}>
              <div className="slide-img"><img src="/src/assets/home.svg" alt="home"/></div>
              <div className="slider-desc">Home</div>
            </span>
            <span className="slider-label" data-value="1" onClick={handleSliderClick}>
              <div className="slide-img"><img src="/src/assets/locker.svg" alt="home"/></div>
              <div className="slider-desc">Pickup</div>
            </span>
                </div>
                <div className="track">
                    <div className="thumb" data-value="0"></div>
                </div>
            </div>
            <button className="button" id="slider-button" onClick={handleSliderButtonClick}>Next</button>
        </div>
    )
}

function handleSliderClick() {
    const slider = document.getElementById('delivery-slider')
    const thumb = slider.querySelector<HTMLElement>('.thumb')

    const currentValue = thumb.dataset.value
    const newValue = currentValue === '0' ? '1' : '0'

    thumb.dataset.value = newValue
    thumb.style.left = newValue === '0' ? '0%' : 'calc(100% - 20px)'

    document.querySelectorAll<HTMLElement>('.slider-label').forEach(label => {
        if (label.dataset.value === newValue) {
            label.classList.add('active')
        } else {
            label.classList.remove('active')
        }
    })
}

function handleSliderButtonClick() {
    const senderForm = document.getElementById('sender-form-container')
    const sliderDiv = document.getElementById('slider')

    sliderDiv.style.display = 'none'
    senderForm.style.display = 'block'
    const secondStep = document.getElementById('second-step')
    secondStep.classList.add('active')
}