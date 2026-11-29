"use strict";

(() => {
    const panel = document.getElementById("rix-viewer");
    const canvas = panel.querySelector("canvas");
    const mode = panel.querySelector("select");
    const details = panel.querySelector("output");
    const pixelStart = 778;
    let image;

    function parse(bytes) {
        if (bytes.length < pixelStart || String.fromCharCode(...bytes.subarray(0, 4)) !== "RIX3")
            throw new Error("Expected a RIX3 header and a 768-byte palette.");
        const header = new DataView(bytes.buffer, bytes.byteOffset);
        const width = header.getUint16(4, true);
        const height = header.getUint16(6, true);
        if (bytes[8] !== 0xaf || bytes[9] !== 0)
            throw new Error("Choose a linear, uncompressed VGA RIX (AF 00).");
        if (!width || !height || width > 4096 || height > 4096)
            throw new Error("The preview supports dimensions from 1 to 4096 pixels per side.");
        if (bytes.length < pixelStart + width * height) throw new Error("The pixel data is truncated.");
        const palette = bytes.subarray(10, pixelStart);
        if (palette.some(channel => channel > 63)) throw new Error("Palette contains a channel above VGA maximum 63.");
        return {width, height, palette, pixels: bytes.subarray(pixelStart, pixelStart + width * height)};
    }

    function sample() {
        const width = 160, height = 48;
        const bytes = new Uint8Array(pixelStart + width * height);
        bytes.set([82, 73, 88, 51, width, 0, height, 0, 175, 0]);
        const indices = [0, 1, 2, 3, 255];
        const colors = [[8, 37, 26], [19, 50, 42], [48, 53, 37], [55, 34, 13], [63, 44, 23]];
        indices.forEach((index, i) => bytes.set(colors[i], 10 + index * 3));
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) bytes[pixelStart + y * width + x] = indices[Math.floor(x / 32)];
        }
        return parse(bytes);
    }

    const toRGB = channel => (channel << 2) | (channel >> 4);
    function color(index) {
        if (mode.value === "ce" && index === 255) return [0, 0, 0];
        return Array.from(image.palette.subarray(index * 3, index * 3 + 3), toRGB);
    }
    const selection = inspectCanvas(canvas, (x, y) => {
        if (!image) return;
        const index = image.pixels[y * image.width + x];
        let displayIndex = index;
        if (mode.value === "ce" && (index === 0 || index === 255)) displayIndex = 255 - index;
        const stored = image.palette.subarray(index * 3, index * 3 + 3);
        details.textContent = "Pixel (" + x + ", " + y + ") · Stored index " + index +
            " · VGA RGB (" + stored.join(", ") + ") · Display index " + displayIndex +
            " · RGB8 (" + color(index).join(", ") + ")";
    });

    function draw() {
        if (!image) return;
        const ctx = canvas.getContext("2d");
        const frame = ctx.createImageData(image.width, image.height);
        const lookup = Array.from({length: 256}, (_, i) => [...color(i), 255]);
        image.pixels.forEach((index, i) => frame.data.set(lookup[index], i * 4));
        ctx.putImageData(frame, 0, 0);
        selection.refresh();
    }
    mode.addEventListener("change", draw);
    function show(parsed, name) {
        image = parsed;
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.hidden = mode.disabled = false;
        draw();
        selection.reset();
        return name + " · " + image.width + " × " + image.height;
    }
    bindViewerFiles(panel, 32 * 1024 * 1024, async file => {
        const parsed = parse(new Uint8Array(await file.arrayBuffer()));
        return () => show(parsed, file.name);
    }, () => show(sample(), "Sample palette strip · outer bands use indexes 0 and 255"), () => {
        image = null;
        canvas.hidden = mode.disabled = true;
        details.textContent = "";
    });
})();
