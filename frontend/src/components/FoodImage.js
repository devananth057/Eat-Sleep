import React from "react";
export default function FoodImage({src,alt,className="",...props}) {
    return <img {...props} className={className} src={src || "/images/fallback.webp"} alt={alt} loading="lazy" onError={e => { if (!e.currentTarget.src.endsWith("/images/fallback.webp")) e.currentTarget.src = "/images/fallback.webp"; }} />;
}
