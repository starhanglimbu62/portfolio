import type { Education, Experience } from "../types/content";

function formatDate(date: string, isCurrent: boolean) {
  if (isCurrent) return "Present";
  if (!date) return "";
  return date.slice(0, 4);
}

export function Timeline({
  education,
  experience,
}: {
  education: Education[];
  experience: Experience[];
}) {
  return (
    <div className="timeline">
      {education.map((item) => (
        <article className="timeline__row" key={`${item.institution}-${item.start_date}`}>
          <p className="timeline__date">
            {item.start_date.slice(0, 4)}–{formatDate(item.end_date ?? "", item.is_current)}
          </p>
          <div>
            <p className="eyebrow">Education</p>
            <h3>{item.institution}</h3>
            <p className="timeline__role">{item.degree}</p>
            {item.field_of_study ? <p>{item.field_of_study}</p> : null}
            {item.location ? <p>{item.location}</p> : null}
            {item.description ? <p>{item.description}</p> : null}
          </div>
        </article>
      ))}
      {experience.map((item) => (
        <article className="timeline__row" key={`${item.organization}-${item.start_date}`}>
          <p className="timeline__date">
            {item.start_date.slice(0, 4)}–{formatDate(item.end_date ?? "", item.is_current)}
          </p>
          <div>
            <p className="eyebrow">{item.kind}</p>
            <h3>{item.organization}</h3>
            <p className="timeline__role">{item.role}</p>
            {item.location ? <p>{item.location}</p> : null}
            {item.description ? <p>{item.description}</p> : null}
            {item.highlights.length ? (
              <ul>
                {item.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
