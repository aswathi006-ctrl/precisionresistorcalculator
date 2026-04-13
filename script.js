/* ============================================
   PRECISION RESISTOR CALCULATOR - LOGIC
   4-Band Resistor Color Code Calculator
   ============================================ */

// ---- Color Data ----
const COLOR_DATA = [
  { name: 'Black',  hex: '#2C2C2C', svgHex: '#1A1A1A', textColor: '#fff', digit: 0, multiplier: 1,           tolerance: null,  multLabel: '×1',    tolLabel: null,     glowColor: 'rgba(100,100,100,0.4)' },
  { name: 'Brown',  hex: '#8B4513', svgHex: '#8B4513', textColor: '#fff', digit: 1, multiplier: 10,          tolerance: 1,     multLabel: '×10',   tolLabel: '±1%',    glowColor: 'rgba(139,69,19,0.5)' },
  { name: 'Red',    hex: '#DC3545', svgHex: '#DC3545', textColor: '#fff', digit: 2, multiplier: 100,         tolerance: 2,     multLabel: '×100',  tolLabel: '±2%',    glowColor: 'rgba(220,53,69,0.5)' },
  { name: 'Orange', hex: '#FF6D00', svgHex: '#FF6D00', textColor: '#fff', digit: 3, multiplier: 1000,        tolerance: null,  multLabel: '×1K',   tolLabel: null,     glowColor: 'rgba(255,109,0,0.5)' },
  { name: 'Yellow', hex: '#FFD600', svgHex: '#FFD600', textColor: '#333', digit: 4, multiplier: 10000,       tolerance: null,  multLabel: '×10K',  tolLabel: null,     glowColor: 'rgba(255,214,0,0.5)' },
  { name: 'Green',  hex: '#43A047', svgHex: '#43A047', textColor: '#fff', digit: 5, multiplier: 100000,      tolerance: 0.5,   multLabel: '×100K', tolLabel: '±0.5%',  glowColor: 'rgba(67,160,71,0.5)' },
  { name: 'Blue',   hex: '#1E88E5', svgHex: '#1E88E5', textColor: '#fff', digit: 6, multiplier: 1000000,     tolerance: 0.25,  multLabel: '×1M',   tolLabel: '±0.25%', glowColor: 'rgba(30,136,229,0.5)' },
  { name: 'Violet', hex: '#9B30FF', svgHex: '#8E24AA', textColor: '#fff', digit: 7, multiplier: 10000000,    tolerance: 0.1,   multLabel: '×10M',  tolLabel: '±0.1%',  glowColor: 'rgba(155,48,255,0.5)' },
  { name: 'Grey',   hex: '#808080', svgHex: '#808080', textColor: '#fff', digit: 8, multiplier: 100000000,   tolerance: 0.05,  multLabel: '×100M', tolLabel: '±0.05%', glowColor: 'rgba(128,128,128,0.5)' },
  { name: 'White',  hex: '#F0F0F0', svgHex: '#F0F0F0', textColor: '#333', digit: 9, multiplier: 1000000000,  tolerance: null,  multLabel: '×1G',   tolLabel: null,     glowColor: 'rgba(240,240,240,0.5)' },
  { name: 'Gold',   hex: '#CFB53B', svgHex: '#CFB53B', textColor: '#333', digit: null, multiplier: 0.1,      tolerance: 5,     multLabel: '×0.1',  tolLabel: '±5%',    glowColor: 'rgba(207,181,59,0.5)' },
  { name: 'Silver', hex: '#C0C0C0', svgHex: '#C0C0C0', textColor: '#333', digit: null, multiplier: 0.01,     tolerance: 10,    multLabel: '×0.01', tolLabel: '±10%',   glowColor: 'rgba(192,192,192,0.5)' },
];

// ---- Helper Functions ----
function getColorByName(name) {
  return COLOR_DATA.find(c => c.name === name);
}

function getDigitColors() {
  return COLOR_DATA.filter(c => c.digit !== null);
}

function getMultiplierColors() {
  return COLOR_DATA.filter(c => c.multiplier !== undefined);
}

function getToleranceColors() {
  return COLOR_DATA.filter(c => c.tolerance !== null);
}

// ---- State ----
const state = {
  band1: 'Yellow',     // digit 4
  band2: 'Violet',     // digit 7
  multiplier: 'Brown', // ×10
  tolerance: 'Gold',   // ±5%
};

// ---- DOM References ----
const DOM = {
  band1Grid: document.getElementById('band1-grid'),
  band2Grid: document.getElementById('band2-grid'),
  multiplierGrid: document.getElementById('multiplier-grid'),
  toleranceGrid: document.getElementById('tolerance-grid'),
  svgBand1: document.getElementById('svg-band1'),
  svgBand2: document.getElementById('svg-band2'),
  svgBand3: document.getElementById('svg-band3'),
  svgBand4: document.getElementById('svg-band4'),
  resultValue: document.getElementById('result-value'),
  resultUnit: document.getElementById('result-unit'),
  resultMin: document.getElementById('result-min'),
  resultMax: document.getElementById('result-max'),
  resultFormula: document.getElementById('result-formula'),
  toleranceDots: document.getElementById('result-tolerance-dots'),
};

// ---- Render Color Grids ----
function createSwatch(color, bandType, label, subLabel) {
  const el = document.createElement('div');
  el.className = 'color-swatch';
  el.dataset.color = color.name;
  el.dataset.band = bandType;
  el.style.setProperty('--selected-glow', color.glowColor);

  const isSelected = state[bandType] === color.name;
  if (isSelected) el.classList.add('selected');

  el.innerHTML = `
    <div class="swatch-circle" style="background-color: ${color.hex};"></div>
    <span class="swatch-name">${label}</span>
    <span class="swatch-value">${subLabel}</span>
  `;

  el.addEventListener('click', () => selectColor(bandType, color.name));
  return el;
}

function renderBandGrid(container, colors, bandType, labelFn, subLabelFn) {
  container.innerHTML = '';
  colors.forEach(color => {
    const label = labelFn(color);
    const subLabel = subLabelFn(color);
    container.appendChild(createSwatch(color, bandType, label, subLabel));
  });
}

function renderAllGrids() {
  const digitColors = getDigitColors();
  const multiplierColors = getMultiplierColors();
  const toleranceColors = getToleranceColors();

  renderBandGrid(
    DOM.band1Grid,
    digitColors,
    'band1',
    c => c.name,
    c => `(${c.digit})`
  );

  renderBandGrid(
    DOM.band2Grid,
    digitColors,
    'band2',
    c => c.name,
    c => `(${c.digit})`
  );

  renderBandGrid(
    DOM.multiplierGrid,
    multiplierColors,
    'multiplier',
    c => c.multLabel,
    c => c.name
  );

  renderBandGrid(
    DOM.toleranceGrid,
    toleranceColors,
    'tolerance',
    c => c.tolLabel,
    c => c.name
  );
}

// ---- Selection Logic ----
function selectColor(bandType, colorName) {
  state[bandType] = colorName;

  // Update swatch selection highlighting
  const container = document.getElementById(`${bandType === 'band1' ? 'band1' : bandType === 'band2' ? 'band2' : bandType}-grid`);
  container.querySelectorAll('.color-swatch').forEach(sw => {
    sw.classList.toggle('selected', sw.dataset.color === colorName);
  });

  updateResistor();
  updateResult();
}

// ---- Update Resistor SVG ----
function updateResistor() {
  const b1 = getColorByName(state.band1);
  const b2 = getColorByName(state.band2);
  const mult = getColorByName(state.multiplier);
  const tol = getColorByName(state.tolerance);

  if (b1) DOM.svgBand1.setAttribute('fill', b1.svgHex);
  if (b2) DOM.svgBand2.setAttribute('fill', b2.svgHex);
  if (mult) DOM.svgBand3.setAttribute('fill', mult.svgHex);
  if (tol) DOM.svgBand4.setAttribute('fill', tol.svgHex);
}

// ---- Calculate & Display Result ----
function calculate() {
  const b1 = getColorByName(state.band1);
  const b2 = getColorByName(state.band2);
  const mult = getColorByName(state.multiplier);
  const tol = getColorByName(state.tolerance);

  if (!b1 || !b2 || !mult || !tol) return null;

  const baseValue = b1.digit * 10 + b2.digit;
  const value = baseValue * mult.multiplier;
  const tolerancePercent = tol.tolerance;
  const min = value * (1 - tolerancePercent / 100);
  const max = value * (1 + tolerancePercent / 100);

  return { value, baseValue, tolerancePercent, min, max, multiplier: mult.multiplier };
}

function formatResistance(value) {
  if (Math.abs(value) >= 1e6) {
    const v = value / 1e6;
    return { display: formatNumber(v), unit: 'MΩ' };
  }
  if (Math.abs(value) >= 1e3) {
    const v = value / 1e3;
    return { display: formatNumber(v), unit: 'kΩ' };
  }
  return { display: formatNumber(value), unit: 'Ω' };
}

function formatNumber(n) {
  if (Number.isInteger(n)) return n.toString();
  // Remove trailing zeros
  const s = n.toPrecision(4);
  return parseFloat(s).toString();
}

function formatMultiplier(mult) {
  if (mult >= 1e6) return `${mult / 1e6}M`;
  if (mult >= 1e3) return `${mult / 1e3}K`;
  if (mult === 0.1) return '0.1';
  if (mult === 0.01) return '0.01';
  return mult.toString();
}

function updateResult() {
  const result = calculate();
  if (!result) return;

  // Format main value
  const formatted = formatResistance(result.value);

  // Animate value change
  DOM.resultValue.classList.remove('animate');
  void DOM.resultValue.offsetWidth; // Force reflow
  DOM.resultValue.classList.add('animate');

  DOM.resultValue.textContent = formatted.display;
  DOM.resultUnit.textContent = formatted.unit;

  // Format min/max
  const minFormatted = formatResistance(result.min);
  const maxFormatted = formatResistance(result.max);

  DOM.resultMin.textContent = `${minFormatted.display} ${minFormatted.unit}`;
  DOM.resultMax.textContent = `${maxFormatted.display} ${maxFormatted.unit}`;

  // Update formula
  const b1 = getColorByName(state.band1);
  const b2 = getColorByName(state.band2);
  const mult = getColorByName(state.multiplier);
  const tol = getColorByName(state.tolerance);

  DOM.resultFormula.innerHTML = `(${b1.digit} × 10 + ${b2.digit}) × <strong>${formatMultiplier(result.multiplier)}</strong> = <strong>${formatted.display} ${formatted.unit}</strong>`;

  // Update tolerance dots
  renderToleranceDots(tol);
}

function renderToleranceDots(activeTol) {
  const tolColors = getToleranceColors();
  DOM.toleranceDots.innerHTML = '';

  tolColors.forEach(color => {
    const dot = document.createElement('div');
    dot.className = 'tolerance-dot';
    dot.style.backgroundColor = color.hex;
    if (color.name === activeTol.name) {
      dot.classList.add('active');
    }
    dot.title = `${color.name}: ${color.tolLabel}`;
    DOM.toleranceDots.appendChild(dot);
  });
}

// ---- Initialize ----
function init() {
  renderAllGrids();
  updateResistor();
  updateResult();
}

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
