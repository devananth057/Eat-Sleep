import React from "react";
import { Link } from "react-router-dom";
export default function Brand() {
    return <Link to="/" className="brand" aria-label="Eat and Sleep home"><span className="brand-mark" aria-hidden="true">e<span>.</span></span><span className="brand-word">eat<span>&amp;</span>sleep<small>FOOD, MADE EASY.</small></span></Link>;
}
