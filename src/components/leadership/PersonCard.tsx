import { LeadershipPortrait } from "@/components/leadership/LeadershipPortrait";

/**
 * A portrait card for one person, shared by the Leadership and Staff pages.
 * `wide` puts the photo beside the text; `compact` tightens tile grids.
 */
export function PersonCard({
  person,
  wide = false,
  compact = false,
}: {
  person: { name: string; role: string; detail?: string; image: string };
  wide?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={`group h2-person${wide ? " is-wide" : ""}${compact ? " is-compact" : ""}`}>
      <LeadershipPortrait src={person.image} alt={person.name} label={person.role} />
      <div>
        <small>{person.role}</small>
        <h3>{person.name}</h3>
        {person.detail && <p>{person.detail}</p>}
      </div>
    </div>
  );
}
