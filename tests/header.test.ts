// The banner and the menu stay at the top while the page scrolls. These check the parts that have to agree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const base = read('layouts/Base.astro');
const bar = read('components/TopBar.astro');
const css = read('styles/global.css');
const WHEN = '(min-width: 18.01em) and (min-height: 30em)';

test('the banner and the menu are in one header that sticks to the top', () => {
  assert.match(base, /<div class="site-head">\s*<LatheportBanner \/>\s*<TopBar \/>\s*<\/div>/);
  assert.match(base, /position: sticky;\s*top: 0;/);
});

test('the header, the jump offset and the phone menu switch on under the same condition', () => {
  for (const [name, text] of Object.entries({ base, bar, css })) assert.ok(text.includes(`@media ${WHEN}`), name);
});

test('a jump to a section stops below the header, and focusing a header link does not move the page', () => {
  assert.match(css, /scroll-padding-top: calc\(var\(--head\) \+ 2rem\)/);
  assert.match(css, /\.site-head :is\(a, summary\) \{\s*scroll-margin-top: calc\(var\(--head\) \* -1 - 2rem\)/);
  assert.match(bar, /focus\(\{ preventScroll: true \}\)/);
});

test('the fade keeps its timeline out of the rule with the animation shorthand', () => {
  const rules = base.match(/\{[^{}]*\}/g) ?? [];
  assert.ok(rules.some((r) => r.includes('animation-timeline: scroll')));
  assert.ok(!rules.some((r) => /animation:/.test(r) && /animation-timeline:/.test(r)));
});
