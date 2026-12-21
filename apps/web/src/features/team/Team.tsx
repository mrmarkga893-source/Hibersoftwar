import { TEAM } from '@/content/site';

export function Team() {
  return (
    <section className="team" id="team">
      <div className="wrap head rv">
        <h2>The people behind Hibret</h2>
        <p>Two builders who design, build, launch and support your systems.</p>
      </div>

      <div className="track-x" id="tx">
        {TEAM.map((member) => (
          <article className="mem rv" key={member.name}>
            <span className="founder">{member.founder}</span>

            {member.image ? (
              // A plain img keeps the exact avatar shape and border from the design.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="av"
                alt={member.name}
                src={member.image}
                width={120}
                height={120}
              />
            ) : (
              <div className="av">{member.initials}</div>
            )}

            <h3>{member.name}</h3>
            <div className="role">{member.role}</div>
            <div className="skills">
              {member.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
            <p>{member.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
