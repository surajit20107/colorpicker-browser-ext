const colorPreview = document.querySelector('#colorPreview');
const colorInput = document.querySelector('#colorInput');
const hexValue = document.querySelector('#hexValue');
const pickBtn = document.querySelector('#pickBtn');
const copyBtn = document.querySelector('#copyBtn');
const copyBtnSm = document.querySelector('#copyBtnSm');
const formattedValue = document.querySelector('#formattedValue');
const tabs = document.querySelectorAll('.tab');
const historyList = document.querySelector('#historyList');
const clearBtn = document.querySelector('#clearBtn');
const historySection = document.querySelector('#historySection');
const toast = document.querySelector('#toast');

const HISTORY_KEY = 'colorPickerHistory';
const MAX_HISTORY = 12;
let currentColor = '#facc15';
let activeFormat = 'hex';

function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const bigint = parseInt(clean, 16);
    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255,
    };
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
    };
}

function formatColor(hex, format) {
    if (format === 'hex') return hex;
    const { r, g, b } = hexToRgb(hex);
    if (format === 'rgb') return `rgb(${r}, ${g}, ${b})`;
    const { h, s, l } = rgbToHsl(r, g, b);
    return `hsl(${h}, ${s}%, ${l}%)`;
}

function setColor(hex) {
    currentColor = hex;
    colorPreview.style.background = hex;
    colorInput.value = hex;
    hexValue.textContent = hex;
    updateFormattedValue();
}

function updateFormattedValue() {
    formattedValue.textContent = formatColor(currentColor, activeFormat);
    formattedValue.style.color = currentColor;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 1500);
}

function showCopied(btn) {
    const original = btn.innerHTML;
    btn.classList.add('copied');
    btn.querySelector('.copyText').textContent = 'Copied!';
    setTimeout(() => {
        btn.classList.remove('copied');
        btn.querySelector('.copyText').textContent = 'Copy';
    }, 1200);
}

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch (err) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
    }
}

function loadHistory() {
    try {
        const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
        return Array.isArray(stored) ? stored : [];
    } catch (e) {
        return [];
    }
}

function saveHistory(history) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function addToHistory(hex) {
    let history = loadHistory().filter(c => c.toLowerCase() !== hex.toLowerCase());
    history.unshift(hex);
    if (history.length > MAX_HISTORY) history = history.slice(0, MAX_HISTORY);
    saveHistory(history);
    renderHistory();
}

function renderHistory() {
    const history = loadHistory();
    if (history.length === 0) {
        historyList.innerHTML = '<div class="history-empty">No colors picked yet</div>';
        return;
    }
    historyList.innerHTML = '';
    history.forEach(hex => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.style.background = hex;
        item.dataset.color = hex;
        item.title = hex;
        item.addEventListener('click', () => {
            setColor(hex);
            addToHistory(hex);
            showToast(`${hex} selected`);
        });
        historyList.appendChild(item);
    });
}

pickBtn.addEventListener('click', async () => {
    if (!window.EyeDropper) {
        showToast('EyeDropper not supported');
        return;
    }
    try {
        const eyeDropper = new EyeDropper();
        const result = await eyeDropper.open();
        setColor(result.sRGBHex);
        addToHistory(result.sRGBHex);
    } catch (error) {
        // User cancelled the picker
    }
});

colorInput.addEventListener('input', () => {
    setColor(colorInput.value);
});

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeFormat = tab.dataset.format;
        updateFormattedValue();
    });
});

copyBtn.addEventListener('click', async () => {
    await copyToClipboard(currentColor);
    showToast(`${currentColor} copied`);
    showCopied(copyBtn);
});

copyBtnSm.addEventListener('click', async () => {
    const value = formatColor(currentColor, activeFormat);
    await copyToClipboard(value);
    showToast(`Copied ${value}`);
    copyBtnSm.classList.add('copied');
    setTimeout(() => copyBtnSm.classList.remove('copied'), 1200);
});

clearBtn.addEventListener('click', () => {
    saveHistory([]);
    renderHistory();
    showToast('History cleared');
});

renderHistory();
