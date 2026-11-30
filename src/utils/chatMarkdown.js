// The little Markdown the chatbot replies use: **bold** and [label](http url).
// Unclosed or unsupported markup stays as plain text.

const LINK = /\[((?:[^\]])+)\]\((https?:\/\/[^)\s]+)\)/;
const INLINE = new RegExp(`${LINK.source}|\\*\\*((?:(?!\\*\\*).)+)\\*\\*`, 'g');

export function parseInline(text) {
    const tokens = [];
    let last = 0;
    for (const m of text.matchAll(INLINE)) {
        if (m.index > last) tokens.push({ type: 'text', text: text.slice(last, m.index) });
        const [whole, label, href, bold] = m;
        tokens.push(href
            // Link labels are shown as plain text, so drop any bold markers inside them
            ? { type: 'link', label: label.replaceAll('**', ''), href }
            // Bold can wrap a link
            : { type: 'bold', children: parseInline(bold) });
        last = m.index + whole.length;
    }
    if (last < text.length) tokens.push({ type: 'text', text: text.slice(last) });
    return tokens;
}

/** Ids of the campgrounds a reply links to, in order, without repeats. */
export function campgroundIds(content) {
    const links = content.matchAll(new RegExp(LINK.source, 'g'));
    const ids = [...links]
        .map(([, , href]) => href.match(/\/campgrounds\/([a-f0-9]{24})(?![a-z0-9])/i)?.[1])
        .filter(Boolean);
    return [...new Set(ids)];
}
