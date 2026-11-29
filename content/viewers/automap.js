"use strict";

(() => {
    const headerSize = 1925, planeSize = 10000, maxBytes = 8 * 1024 * 1024;
    const panel = document.getElementById("automap-panel");
    const canvas = panel.querySelector("canvas");
    const mapSelect = panel.querySelector('[name="map"]');
    const elevationSelect = panel.querySelector('[name="elevation"]');
    const details = panel.querySelector("output");
    const entryInfo = panel.querySelector(".entry-info");
    const names = ["Empty", "Wall", "Scenery", "Reserved"];
    const colors = [[15, 24, 20], [71, 217, 148], [185, 151, 91], [194, 137, 196]];
    let entries = [], plane;

    function unpack(input) {
        const out = new Uint8Array(planeSize);
        const ring = new Uint8Array(4096);
        let head = 4078, source = 0, target = 0;
        ring.fill(32, 0, head);
        function next() {
            if (source >= input.length) throw new Error("Truncated LZSS entry.");
            return input[source++];
        }
        function emit(byte) {
            ring[head] = out[target++] = byte;
            head = (head + 1) & 4095;
        }
        while (target < out.length) {
            const flags = next();
            for (let bit = 0; bit < 8 && target < out.length; bit++) {
                if (flags & (1 << bit)) {
                    emit(next());
                } else {
                    const low = next(), high = next();
                    const start = low | ((high & 240) << 4);
                    const count = (high & 15) + 3;
                    for (let i = 0; i < count && target < out.length; i++) {
                        emit(ring[(start + i) & 4095]);
                    }
                }
            }
        }
        return out;
    }

    function parse(bytes) {
        if (bytes.length < headerSize || bytes[0] !== 1) throw new Error("Expected a version 1 AUTOMAP.DB header (1925 bytes).");
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const total = view.getInt32(1);
        if (total !== bytes.length) throw new Error("Declared database length differs from the file length.");
        const records = [];
        for (let slot = 0; slot < 480; slot++) {
            const offset = view.getInt32(5 + 4 * slot);
            if (offset <= 0) continue;
            if (offset < headerSize || offset > total - 5) throw new Error("Directory offset falls outside the record area.");
            const size = view.getInt32(offset), flag = bytes[offset + 4];
            if (size <= 0 || size > planeSize || offset + 5 + size > total)
                throw new Error("Invalid stored entry length at byte " + offset + ".");
            if (flag > 1 || (flag === 0 && size !== planeSize))
                throw new Error("Invalid entry type or raw plane length at byte " + offset + ".");
            records.push({map: Math.floor(slot / 3), elevation: slot % 3, offset, flag,
                data: bytes.subarray(offset + 5, offset + 5 + size)});
        }
        return records;
    }

    async function readDatabase(file) {
        const magic = new Uint8Array(await file.slice(0, 2).arrayBuffer());
        if (magic[0] !== 31 || magic[1] !== 139) return parse(new Uint8Array(await file.arrayBuffer()));
        if (typeof DecompressionStream === "undefined") throw new Error("Unzip the slot copy to AUTOMAP.DB in this browser.");
        const reader = file.stream().pipeThrough(new DecompressionStream("gzip")).getReader();
        const chunks = [];
        let length = 0;
        while (true) {
            const {done, value} = await reader.read();
            if (done) break;
            length += value.length;
            if (length > maxBytes) {
                await reader.cancel();
                throw new Error("Expanded database exceeds the viewer limit of 8 MiB.");
            }
            chunks.push(value);
        }
        const bytes = new Uint8Array(length);
        let at = 0;
        for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.length; }
        return parse(bytes);
    }

    function sample() {
        const slots = [0, 1, 6]; // Two elevations for map 0, one for map 2.
        const bytes = new Uint8Array(headerSize + slots.length * (5 + planeSize));
        const view = new DataView(bytes.buffer);
        bytes[0] = 1;
        view.setInt32(1, bytes.length);
        slots.forEach((slot, i) => {
            const offset = headerSize + i * (5 + planeSize);
            view.setInt32(5 + 4 * slot, offset);
            view.setInt32(offset, planeSize);
            const data = bytes.subarray(offset + 5, offset + 5 + planeSize);
            for (let y = 28; y < 170; y++) {
                for (let x = 24; x < 176; x++) {
                    const col = (x - 24) % (38 + i * 4), row = (y - 28) % (46 - i * 4);
                    let cell = 0;
                    if ((col === 0 && row > 5) || (row === 0 && col > 6)) cell = 1;
                    else if (col > 8 && col < 15 && row > 9 && row < 16) cell = 2;
                    data[y * 50 + (x >> 2)] |= cell << (6 - 2 * (x % 4));
                }
            }
            data[0] = 0x18;
        });
        return parse(bytes);
    }

    function cellAt(x, y) {
        return (plane[y * 50 + (x >> 2)] >> (6 - 2 * (x % 4))) & 3;
    }
    const selection = inspectCanvas(canvas, (x, y) => {
        if (!plane) return;
        const cell = cellAt(x, y);
        details.textContent = "Stored cell (" + x + ", " + y + ") · " + names[cell] +
            " (" + cell + ") · Plane byte " + (y * 50 + (x >> 2));
    });
    function draw() {
        const entry = entries.find(e => e.map === Number(mapSelect.value) && e.elevation === Number(elevationSelect.value));
        if (!entry) return;
        try {
            plane = entry.flag ? unpack(entry.data) : entry.data;
            const ctx = canvas.getContext("2d");
            const frame = ctx.createImageData(200, 200);
            for (let y = 0; y < 200; y++) {
                for (let x = 0; x < 200; x++) {
                    const pos = (y * 200 + x) * 4;
                    frame.data.set(colors[cellAt(x, y)], pos);
                    frame.data[pos + 3] = 255;
                }
            }
            ctx.putImageData(frame, 0, 0);
            entryInfo.textContent = "Record at byte " + entry.offset + " · " + entry.data.length + " stored bytes · " +
                (entry.flag ? "LZSS" : "Raw");
            canvas.hidden = false;
            selection.reset();
        } catch (error) {
            plane = null;
            canvas.hidden = true;
            details.textContent = "";
            entryInfo.textContent = error.message;
        }
    }
    function list(select, values) {
        select.replaceChildren(...values.map(value => new Option(String(value), String(value))));
        select.disabled = !values.length;
    }
    function elevations() {
        list(elevationSelect, entries.filter(e => e.map === Number(mapSelect.value)).map(e => e.elevation));
        draw();
    }
    mapSelect.addEventListener("change", elevations);
    elevationSelect.addEventListener("change", draw);
    function show(records, name) {
        entries = records;
        list(mapSelect, [...new Set(records.map(e => e.map))]);
        elevations();
        return name + (records.length ? " · " + records.length + " recorded map/elevation entries" : " · No recorded elevations.");
    }
    bindViewerFiles(panel, maxBytes, async file => {
        const records = await readDatabase(file);
        return () => show(records, file.name);
    }, () => show(sample(), "Sample database"), () => {
        plane = null;
        entries = [];
        list(mapSelect, []);
        list(elevationSelect, []);
        canvas.hidden = true;
        entryInfo.textContent = details.textContent = "";
    });
})();
