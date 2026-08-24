/* 
2019 Kia Niro EV EX
64kWh Lithium Ion Polymer Battery
https://www.kiamedia.com/us/en/models/niro-ev/2019/specifications

References/Examples:

https://www.chargie.com/resources/how-to-estimate-your-evs-charging-time 

https://blinkcharging.com/charge/electric-vehicle-charging-time-calculator

https://www.reddit.com/r/evcharging/comments/1cnsg9g/calculating_charging_time_for_electric_vehicles/

https://utopia.fyi/type/calculator/

*/

/* State */

const evCharge = {
  fullRange: 280, // mi
  batterySize: 64, // kWh

  minCharge: 0,
  maxCharge: 100,
  minRange: 0,
  maxRange: 500,
  minChargeSpeed: 0,
  maxChargeSpeed: 500,

  currentCharge: 20, // %
  targetRange: 180, // mi
  chargeSpeed: 50, // kW
};

/* Getters */

function currentRange() {
  return Math.round((evCharge.fullRange * evCharge.currentCharge) / 100);
}

function targetCharge() {
  return Math.round(100 * (evCharge.targetRange / evCharge.fullRange));
}

function chargeTime() {
  const chargeNeededPercent = targetCharge() - evCharge.currentCharge;
  const chargeNeededkWh = (evCharge.batterySize * chargeNeededPercent) / 100;
  const chargingTimeHrs = chargeNeededkWh / evCharge.chargeSpeed;
  return Math.round(chargingTimeHrs * 60);
}

/* HTML elements */

const rangeCalculatorForm = document.getElementById('ev-range-calculator');

const fullRangeInput = document.getElementById('full-range');
const batterySizeInput = document.getElementById('battery-size');
const currentChargeInput = document.getElementById('current-charge');
const targetRangeInput = document.getElementById('target-range');
const chargeSpeedInput = document.getElementById('charge-speed');

const currentChargeSlider = document.getElementById('current-charge-slider');
const chargeSpeedSlider = document.getElementById('charge-speed-slider');
const targetRangeSlider = document.getElementById('target-range-slider');

const currentChargeUnit = document.getElementById('current-charge-unit');
const chargeSpeedUnit = document.getElementById('charge-speed-unit');
const targetRangeUnit = document.getElementById('target-range-unit');

const currentRangeInput = document.getElementById('current-range');
const targetChargeOutput = document.getElementById('target-charge');
const chargeTimeOutput = document.getElementById('charge-time');

/* Functions */

function initializeValues() {
  fullRangeInput.valueAsNumber = evCharge.fullRange;
  batterySizeInput.valueAsNumber = evCharge.batterySize;
  currentChargeInput.valueAsNumber = evCharge.currentCharge;
  chargeSpeedInput.valueAsNumber = evCharge.chargeSpeed;
  targetRangeInput.valueAsNumber = evCharge.targetRange;

  currentChargeSlider.valueAsNumber = evCharge.currentCharge;
  chargeSpeedSlider.valueAsNumber = evCharge.chargeSpeed;
  targetRangeSlider.valueAsNumber = evCharge.targetRange;

  currentChargeInput.min = evCharge.minCharge;
  currentChargeInput.max = evCharge.maxCharge;
  currentChargeSlider.min = evCharge.minCharge;
  currentChargeSlider.max = evCharge.maxCharge;

  chargeSpeedInput.min = evCharge.minChargeSpeed;
  chargeSpeedInput.max = evCharge.maxChargeSpeed;
  chargeSpeedSlider.min = evCharge.minChargeSpeed;
  chargeSpeedSlider.max = evCharge.maxChargeSpeed;

  targetRangeInput.min = evCharge.minRange;
  targetRangeInput.max = evCharge.maxRange;
  targetRangeSlider.min = evCharge.minRange;
  targetRangeSlider.max = evCharge.maxRange;
}

function updateCalculatedValues() {
  currentRangeInput.valueAsNumber = currentRange();
  targetChargeOutput.value = targetCharge();
  chargeTimeOutput.value = chargeTime();
}

/* Graph */

// 1. Fixed Pixel Layout Anchor Coordinates
const X_START_PIXEL = 140;
const X_END_PIXEL = 460;
const Y_ZERO_PIXEL = 200;
const Y_MAX_PIXEL = 30;

// 2. Fixed Ranges
const MAX_RANGE_LIMIT = 280;

// Helper conversion math formulas

function getXPixel(minutes, maxTimeLimit) {
  // Prevent division by zero if input is cleared
  const limit = maxTimeLimit || 1;
  return X_START_PIXEL + (minutes / limit) * (X_END_PIXEL - X_START_PIXEL);
}

function getYPixel(miles) {
  return (
    Y_ZERO_PIXEL - (miles / MAX_RANGE_LIMIT) * (Y_ZERO_PIXEL - Y_MAX_PIXEL)
  );
}

function updateChartVisuals() {
  // Fetch current End Time input dynamically
  const p2Min = chargeTime(); // 34; // parseFloat(document.getElementById('timeInput').value) || 0;
  const p2Miles = evCharge.targetRange; // 180; // parseFloat(document.getElementById('rangeInput').value) || 0;

  // Set the dynamic max scale to be exactly the input time plus a 15% buffer
  const timeBufferFactor = 1.05;
  const dynamicMaxTime = p2Min * timeBufferFactor;

  // Calculate Pixel Positions based on the shifting dynamic axis limits
  const p1Min = 0;
  const p1Miles = currentRange(); // 56;
  const p1X = getXPixel(p1Min, dynamicMaxTime);
  const p1Y = getYPixel(p1Miles);

  const p2X = getXPixel(p2Min, dynamicMaxTime);
  const p2Y = getYPixel(p2Miles);

  // Update Point 1 Visual Attributes
  document.getElementById('point1-circle').setAttribute('cx', p1X);
  document.getElementById('point1-circle').setAttribute('cy', p1Y);
  const t1 = document.getElementById('point1-text');
  t1.setAttribute('x', p1X);
  t1.setAttribute('y', p1Y - 12);
  t1.textContent = `${p1Miles} mi`;

  // Update Point 2 Visual Attributes
  document.getElementById('point2-circle').setAttribute('cx', p2X);
  document.getElementById('point2-circle').setAttribute('cy', p2Y);
  const t2 = document.getElementById('point2-text');
  t2.setAttribute('x', p2X);
  t2.setAttribute('y', p2Y - 12);
  t2.textContent = `${p2Miles} mi`;

  // Update Line & Area Fill matching the exact vector proportions
  document
    .getElementById('chart-line')
    .setAttribute('points', `${p1X},${p1Y} ${p2X},${p2Y}`);

  const areaPoints = `${p1X},${Y_ZERO_PIXEL} ${p1X},${p1Y} ${p2X},${p2Y} ${p2X},${Y_ZERO_PIXEL}`;
  document.getElementById('chart-area').setAttribute('points', areaPoints);

  // Dynamically shift and update the structural X-axis text values
  document
    .getElementById('x-label-start')
    .setAttribute('x', getXPixel(0, dynamicMaxTime));

  const endLabel = document.getElementById('x-label-end');
  endLabel.setAttribute('x', getXPixel(p2Min, dynamicMaxTime));
  endLabel.textContent = `${p2Min} min`;
}

/* Event Listeners */

// Form

rangeCalculatorForm.addEventListener('submit', (event) => {
  event.preventDefault();
});

// Current Charge

currentChargeInput.addEventListener('input', (event) => {
  evCharge.currentCharge = event.target.valueAsNumber;
  currentChargeSlider.valueAsNumber = evCharge.currentCharge;
  updateCalculatedValues();
  updateChartVisuals();
});

currentChargeSlider.addEventListener('input', (event) => {
  evCharge.currentCharge = event.target.valueAsNumber;
  currentChargeInput.valueAsNumber = evCharge.currentCharge;
  updateCalculatedValues();
  updateChartVisuals();
});

currentChargeUnit.addEventListener('click', () => {
  currentChargeInput.focus();
});

// Charge Speed

chargeSpeedInput.addEventListener('input', (event) => {
  evCharge.chargeSpeed = event.target.valueAsNumber;
  chargeSpeedSlider.valueAsNumber = evCharge.chargeSpeed;
  updateCalculatedValues();
  updateChartVisuals();
});

chargeSpeedSlider.addEventListener('input', (event) => {
  evCharge.chargeSpeed = event.target.valueAsNumber;
  chargeSpeedInput.valueAsNumber = evCharge.chargeSpeed;
  updateCalculatedValues();
  updateChartVisuals();
});

chargeSpeedUnit.addEventListener('click', () => {
  chargeSpeedInput.focus();
});

// Target Range

targetRangeInput.addEventListener('input', (event) => {
  evCharge.targetRange = event.target.valueAsNumber;
  targetRangeSlider.valueAsNumber = evCharge.targetRange;
  updateCalculatedValues();
  updateChartVisuals();
});

targetRangeSlider.addEventListener('input', (event) => {
  evCharge.targetRange = event.target.valueAsNumber;
  targetRangeInput.valueAsNumber = evCharge.targetRange;
  updateCalculatedValues();
  updateChartVisuals();
});

targetRangeUnit.addEventListener('click', () => {
  targetRangeInput.focus();
});

/* Main */

initializeValues();
updateCalculatedValues();
updateChartVisuals();
