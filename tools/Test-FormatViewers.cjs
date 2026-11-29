// Run against a built _site with Playwright and Chromium (or set VIEWER_BROWSER to a Chromium executable).
const assert = require("node:assert/strict");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {gzipSync} = require("node:zlib");
const {chromium} = require("playwright");

function rixFixture() {
    const bytes = Buffer.alloc(781);
    bytes.write("RIX3");
    bytes.writeUInt16LE(3, 4);
    bytes.writeUInt16LE(1, 6);
    bytes[8] = 175;
    bytes.set([63, 0, 0, 0, 63, 0], 10);
    bytes.set([0, 0, 63], 775);
    bytes.set([0, 1, 255], 778);
    return bytes;
}

// First token is a literal. Overlapping ring references repeat it across the plane.
function repeatedPlane(byte) {
    const data = [];
    let remaining = 10000;
    while (remaining > 0) {
        const flag = data.length;
        data.push(0);
        for (let bit = 0; bit < 8 && remaining; bit++) {
            if (remaining === 10000 || remaining < 3) {
                data[flag] |= 1 << bit;
                data.push(byte);
                remaining--;
            } else {
                const length = Math.min(18, remaining);
                data.push(0xee, 0xf0 + length - 3); // ring offset 0xfee = 4078
                remaining -= length;
            }
        }
    }
    return Buffer.from(data);
}

function automapFixture(raw, packed) {
    const headerSize = 1925;
    const data = Buffer.alloc(headerSize + 10 + raw.length + packed.length);
    data[0] = 1;
    data.writeInt32BE(data.length, 1);
    let offset = headerSize;
    for (const [slot, flag, payload] of [[0, 0, raw], [5, 1, packed]]) {
        data.writeInt32BE(offset, 5 + 4 * slot);
        data.writeInt32BE(payload.length, offset);
        data[offset + 4] = flag;
        payload.copy(data, offset + 5);
        offset += 5 + payload.length;
    }
    return data;
}

async function run() {
    const browser = await chromium.launch({executablePath: process.env.VIEWER_BROWSER, headless: true});
    try {
        const page = await browser.newPage({viewport: {width: 390, height: 844}});
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        const open = name => page.goto(pathToFileURL(path.resolve(__dirname, "../_site", name + ".html")).href);
        const upload = (name, buffer) => page.locator('.binary-viewer input').setInputFiles({name, mimeType: "application/octet-stream", buffer});
        const text = async (selector, fragment) => {
            await page.locator(".binary-viewer " + selector).filter({hasText: fragment}).waitFor();
        };
        const pixel = (x, y) => page.locator(".binary-viewer canvas").evaluate((c, [x,y]) =>
            Array.from(c.getContext("2d").getImageData(x, y, 1, 1).data).slice(0, 3), [x,y]);
        await open("rix");
        await text('[role=status]', "Sample palette strip");
        await upload("test.rix", rixFixture());
        await text('[role=status]', "3 × 1");
        assert.deepEqual(await pixel(0, 0), [255, 0, 0]);
        assert.deepEqual(await pixel(2, 0), [0, 0, 255]);
        await page.locator("#rix-viewer select").selectOption("ce");
        assert.deepEqual(await pixel(0, 0), [255, 0, 0]);
        assert.deepEqual(await pixel(1, 0), [0, 255, 0]);
        assert.deepEqual(await pixel(2, 0), [0, 0, 0]);
        await text("output", "Display index 255");
        const canvas = page.locator("#rix-viewer canvas");
        const size = await canvas.boundingBox();
        await canvas.click({position: {x: size.width * 0.87, y: 3}});
        await text("output", "Stored index 255");
        await text("output", "Display index 0");
        await canvas.press("ArrowLeft");
        await text("output", "Stored index 1");
        await upload("short.rix", rixFixture().subarray(0, 779));
        await text('[role=status]', "truncated");
        assert.equal(await canvas.isVisible(), false);
        await page.getByRole("button", {name: "Load sample"}).click();
        await text('[role=status]', "Sample palette strip");

        await open("automap");
        await text('[role=status]', "3 recorded");
        const map = page.locator('select[name=map]');
        const elevation = page.locator('select[name=elevation]');
        await elevation.selectOption("1");
        await map.selectOption("2");
        assert.equal(await elevation.inputValue(), "0");
        const raw = Buffer.alloc(10000);
        raw[0] = 0x18;
        const data = automapFixture(raw, repeatedPlane(0x55));
        for (const [name, bytes] of [["AUTOMAP.DB", data], ["AUTOMAP.SAV", gzipSync(data)]]) {
            await upload(name, bytes);
            await text('[role=status]', name + " · 2 recorded");
            await text(".entry-info", "1925");
            assert.deepEqual(await pixel(1, 0), [71, 217, 148]);
            assert.deepEqual(await pixel(2, 0), [185, 151, 91]);
            await map.selectOption("1");
            assert.equal(await elevation.inputValue(), "2");
            await text(".entry-info", "LZSS");
            assert.deepEqual(await pixel(199, 199), [71, 217, 148]);
        }
        await upload("broken.db", automapFixture(raw, Buffer.from([0])));
        await text('[role=status]', "broken.db");
        await map.selectOption("1");
        await text(".entry-info", "Truncated LZSS");
        assert.equal(await page.locator("#automap-panel canvas").isVisible(), false);
        const empty = Buffer.alloc(1925);
        empty[0] = 1;
        empty.writeInt32BE(empty.length, 1);
        await upload("empty.db", empty);
        await text('[role=status]', "No recorded elevations");
        assert.equal(await map.isDisabled(), true);
        await page.getByRole("button", {name: "Load sample"}).click();
        await text('[role=status]', "3 recorded");
        assert.deepEqual(errors, []);
        console.log("Browser checks passed for RIX pixels, CE remapping, pointer and keyboard inspection, raw and gzip databases, LZSS, selections, errors and sample recovery.");
    } finally {
        await browser.close();
    }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
