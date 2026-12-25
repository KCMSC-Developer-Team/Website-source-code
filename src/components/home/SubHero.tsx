import Image from "next/image";
import type { ReactNode } from "react";

/** The photo hero used by inner pages that share the homepage design. */
export function SubHero({
  image,
  imageAlt,
  position,
  kicker,
  title,
  body,
  actions,
}: {
  image: string;
  imageAlt: string;
  position?: string;
  kicker: string;
  title: string;
  body?: string;
  actions?: ReactNode;
}) {
  return (
    <section className="h2-hero is-sub is-long">
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" style={position ? { objectPosition: position } : undefined} />
      <div className="h2-wrap h2-hero-inner">
        <div>
          <p className="h2-hero-kicker">{kicker}</p>
          <h1>{title}</h1>
        </div>
        <div className="h2-hero-side">
          {body ? <p>{body}</p> : null}
          {actions ? <div className="h2-buttons">{actions}</div> : null}
        </div>
      </div>
    </section>
  );
}
