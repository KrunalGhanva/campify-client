import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInline, campgroundIds } from '../src/utils/chatMarkdown.js';

const A = '6acfc8b239306c9f647a6992';
const B = '6acfc8ba39306c9f647a69c0';
const url = (id) => `https://campify-client.vercel.app/campgrounds/${id}`;

test('a bold link becomes a link, not raw markdown', () => {
    assert.deepEqual(parseInline(`**[Lake Camps](${url(A)})**: nice`), [
        { type: 'bold', children: [{ type: 'link', label: 'Lake Camps', href: url(A) }] },
        { type: 'text', text: ': nice' },
    ]);
});

test('plain links, plain bold and bold inside a link label', () => {
    assert.deepEqual(parseInline(`See [**Lake**](${url(A)}) rated **4.7/5**`), [
        { type: 'text', text: 'See ' },
        { type: 'link', label: 'Lake', href: url(A) },
        { type: 'text', text: ' rated ' },
        { type: 'bold', children: [{ type: 'text', text: '4.7/5' }] },
    ]);
});

test('non-web links stay as text', () => {
    assert.deepEqual(parseInline('[x](javascript:alert(1))'), [
        { type: 'text', text: '[x](javascript:alert(1))' },
    ]);
});

test('campground ids come from links, once each, in order', () => {
    const reply = `**[A](${url(A)})** and [B](${url(B)}), again [A](${url(A)}) and [map](https://example.com/x)`;
    assert.deepEqual(campgroundIds(reply), [A, B]);
});

test('no links means no cards', () => {
    assert.deepEqual(campgroundIds('Pack a tent.'), []);
});
