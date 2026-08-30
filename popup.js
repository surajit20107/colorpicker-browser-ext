const btn = document.querySelector('.changeColorBtn');
const colorGrid = document.querySelector('.colorGrid');
const colorValue = document.querySelector('.colorValue');

btn.addEventListener('click', async () => {
    try {
        const eyeDropper = new EyeDropper();
        const result = await eyeDropper.open();
        const color = result.sRGBHex;

        colorGrid.style.backgroundColor = color;
        colorValue.textContent = color;

    } catch (error) {
        console.error("EyeDropper error:", error);
    }
});
