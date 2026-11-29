"use client";

import { useEffect, useRef } from "react";

const EMBED_URL =
  "https://prod-api-holo-ai.fly.dev/public/seo/embed/69fa81ff-817e-40f7-b713-2d9944ddac0f.js";

export default function HoloBlog() {
  const hostRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Load after the target exists, including navigation back to /blog.
    const script = document.createElement("script");
    script.src = EMBED_URL;
    script.defer = true;
    host.appendChild(script);

    return () => {
      script.remove();
      host.querySelector("#holo-blog")?.replaceChildren();
    };
  }, []);

  return (
    <section ref={hostRef} aria-label="Holo blog articles" className="mt-10">
      <div id="holo-blog" />
    </section>
  );
}
