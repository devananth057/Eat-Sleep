import React from "react";
// Small text glyphs are decorative and never replace accessible action labels.
const glyphs = { search:"⌕", cart:"▣", grid:"▦", order:"▤", pin:"⌖", user:"●", arrow:"→", logout:"↗", fork:"✦", clock:"◷", check:"✓" };
export default function Icon({name}) { return <span className={`ui-icon icon-${name}`} aria-hidden="true">{glyphs[name] || ""}</span>; }
