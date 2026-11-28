const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const colorInput = document.querySelector('.color_choose input[type="color"]');
const my_width = document.querySelector('.line_width input[type="range"]');

const erase = document.getElementById('erase');
const write = document.getElementById('write');
const rollback = document.getElementById('rollback');
const clear_btn = document.getElementById('clear');
const stamp = document.getElementById('stamp');

canvas.width = 695;
canvas.height = 695;

ctx.lineCap = 'round';
ctx.lineJoin = 'round';

let mode = 'write';
let lastClicked = null;
const history = [];


function applyBrush() {
    ctx.lineWidth = Number(my_width.value);
    ctx.strokeStyle = colorInput.value;
    ctx.fillStyle = colorInput.value;
    ctx.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
}

function drawLine(from, to) {
    ctx.beginPath(); // кожен відрізок — окремий шлях
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
}

function saveState() {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 50) history.shift(); // обмежуємо пам’ять
}

function clearCanvas() {
    saveState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

canvas.addEventListener('mousedown', event => {
    saveState();
    applyBrush();
    if (mode === 'stamp') {
        drawStamp(event.offsetX, event.offsetY);
        return;
    }
    lastClicked = { x: event.offsetX, y: event.offsetY };
    drawLine(lastClicked, lastClicked);
});

canvas.addEventListener('mousemove', event => {
    if (!lastClicked) return;
    const curClicked = { x: event.offsetX, y: event.offsetY };
    drawLine(lastClicked, curClicked);
    lastClicked = curClicked;
});

canvas.addEventListener('mouseup', () => { lastClicked = null; });
canvas.addEventListener('mouseleave', () => { lastClicked = null; });

function drawStamp(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y + 4, 24, 0.2, Math.PI - 0.2);    // посмішка
    ctx.stroke();
}

const modeButtons = { write, erase, stamp };

function setMode(newMode) {
    mode = newMode;
    for (const [name, btn] of Object.entries(modeButtons)) {
        btn.classList.toggle('active', name === newMode);
    }
}

write.addEventListener('click', () => setMode('write'));
erase.addEventListener('click', () => setMode('erase'));
stamp.addEventListener('click', () => setMode('stamp'));

rollback.addEventListener('click', () => {
    if (history.length === 0) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.putImageData(history.pop(), 0, 0);
});

clear_btn.addEventListener('click', clearCanvas);


