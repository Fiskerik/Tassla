"""Test larger text without magnifying the viewport, photos, or icons."""


def set_text_scale(page, scale=1.4):
    return page.evaluate("""scale => {
        const baseline = window.__tasslaTextScaleBaseline ??= new WeakMap();
        let resized = 0;
        for (const node of document.querySelectorAll('[dir=auto], input, textarea')) {
            if (node.children.length || getComputedStyle(node).fontFamily.includes('Ionicons')) continue;
            let original = baseline.get(node);
            if (!original) {
                const computed = getComputedStyle(node);
                original = { size: parseFloat(computed.fontSize), line: parseFloat(computed.lineHeight),
                    inlineSize: node.style.fontSize, inlineLine: node.style.lineHeight };
                baseline.set(node, original);
            }
            if (!Number.isFinite(original.size)) continue;
            node.style.fontSize = scale === 1 ? original.inlineSize : original.size * scale + 'px';
            if (Number.isFinite(original.line)) {
                node.style.lineHeight = scale === 1 ? original.inlineLine : original.line * scale + 'px';
            }
            resized += 1;
        }
        return resized;
    }""", scale)
