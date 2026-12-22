import React from "react";
import Brand from "./Brand";
export default function AuthLayout({children}) {
    return <main className="auth-container"><section className="auth-visual"><div className="auth-visual-brand"><Brand /></div><img src="/images/biryani.webp" alt="Freshly prepared biryani"/><div className="auth-visual-copy"><span>LOCAL KITCHENS. GREAT FOOD.</span><h1>Good food.<br/>Better days.</h1><p>Discover your favourites, order in minutes and enjoy every bite.</p></div></section><section className="auth-content"><Brand/>{children}</section></main>;
}
