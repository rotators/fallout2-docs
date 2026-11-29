// Exercise the actual template script without requiring a browser preview.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Element {
    constructor(parent = null) { this.parent = parent; this.listeners = {}; this.attributes = {}; }
    addEventListener(type, callback) { (this.listeners[type] ??= []).push(callback); }
    emit(type, values = {}) {
        const event = { target: this, preventDefault() {}, ...values };
        for (const callback of this.listeners[type] ?? []) callback(event);
    }
    contains(element) { return !!element && (element === this || this.contains(element.parent)); }
    setAttribute(name, value) { this.attributes[name] = value; }
    getAttribute(name) { return this.attributes[name]; }
    focus() { document.activeElement = this; }
    closest(selector) {
        if (selector === 'details') return groups.find(group => group.contains(this)) ?? null;
        if (selector === 'a' || selector === '#site-nav a') return this === link ? link : null;
        return null;
    }
}
const document = new Element();
const header = new Element();
const button = new Element(header);
const nav = new Element(header);
const main = new Element();
const mobile = new Element();
mobile.matches = false;
const groups = [new Element(nav), new Element(nav)];
for (const group of groups) {
    group.open = false;
    group.summary = new Element(group);
    group.querySelector = () => group.summary;
}
const link = new Element(groups[0]);
header.classList = { add() {} };
header.querySelector = selector => selector === '.browse-toggle' ? button : nav;
header.querySelectorAll = () => groups;
document.querySelector = () => header;
document.getElementById = () => main;
button.setAttribute('aria-expanded', 'false');
const template = fs.readFileSync(path.join(__dirname, '../content/templates/layout.html'), 'utf8');
vm.runInNewContext(template.match(/<script>([\s\S]*?)<\/script>/)[1], {
    document, window: { matchMedia: () => mobile }
});

groups[0].summary.emit('click');
assert.equal(groups[0].open, true);
groups[1].summary.emit('click');
assert.equal(groups[0].open, false);
assert.equal(groups[1].open, true);
header.emit('keydown', { key: 'Escape', target: groups[1].summary });
assert.equal(groups[1].open, false);
assert.equal(document.activeElement, groups[1].summary);
header.emit('keydown', { key: 'Escape', target: groups[1].summary });
assert.equal(document.activeElement, groups[1].summary, 'Desktop Escape must not focus hidden Browse');

mobile.matches = true;
mobile.emit('change');
assert.equal(document.activeElement, button);
button.emit('click');
groups[0].summary.emit('click');
header.emit('focusout', { relatedTarget: link });
assert.equal(groups[0].open, true, 'Tab within header keeps menu open');
header.emit('focusout', { relatedTarget: main });
assert.equal(groups[0].open, false);
assert.equal(button.getAttribute('aria-expanded'), 'false');

button.emit('click');
groups[0].summary.emit('click');
link.focus();
header.emit('click', { target: link });
assert.equal(groups[0].open, false);
assert.equal(document.activeElement, main, 'Following a link must not leave focus in a hidden menu');
button.emit('click');
groups[0].summary.emit('click');
button.emit('click');
assert.equal(groups[0].open, false, 'Collapsing Browse resets its submenus');
button.focus();
mobile.matches = false;
mobile.emit('change');
assert.equal(document.activeElement, groups[0].summary);
groups[0].summary.emit('click');
document.emit('click', { target: main });
assert.equal(groups[0].open, false);
console.log('Navigation checks passed: exclusive menus, Escape, focus exit, links, Browse, resize, outside click.');
