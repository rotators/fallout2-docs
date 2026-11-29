"use strict";

// Shared file controls and keyboard/pointer inspection for the binary format guides.
function bindViewerFiles(panel, maxBytes, readFile, showSample, clear) {
    const input = panel.querySelector('[type="file"]');
    const message = panel.querySelector('[role="status"]');
    let generation = 0;
    async function load(file) {
        const current = ++generation;
        clear();
        message.textContent = "Loading…";
        try {
            if (file && file.size > maxBytes) throw new Error("This file exceeds the viewer's size limit.");
            const show = file ? await readFile(file) : showSample;
            if (current === generation) message.textContent = show();
        } catch (error) {
            if (current !== generation) return;
            clear();
            message.textContent = error.message;
        }
    }
    input.addEventListener("change", () => load(input.files[0]));
    panel.querySelector("button").addEventListener("click", () => {
        input.value = "";
        load(null);
    });
    load(null);
}

function inspectCanvas(canvas, describe) {
    let x = 0;
    let y = 0;
    function select(nextX, nextY) {
        x = Math.max(0, Math.min(canvas.width - 1, nextX));
        y = Math.max(0, Math.min(canvas.height - 1, nextY));
        describe(x, y);
    }
    canvas.addEventListener("click", event => {
        const rect = canvas.getBoundingClientRect();
        select(Math.floor((event.clientX - rect.left) * canvas.width / rect.width),
               Math.floor((event.clientY - rect.top) * canvas.height / rect.height));
    });
    const steps = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
    canvas.addEventListener("keydown", event => {
        if (!Object.hasOwn(steps, event.key)) return;
        event.preventDefault();
        const [dx, dy] = steps[event.key];
        select(x + dx, y + dy);
    });
    return {reset: () => select(0, 0), refresh: () => select(x, y)};
}
