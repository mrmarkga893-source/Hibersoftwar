import { useSiteContent } from '@/content/SiteContentContext';
import { TEAM } from '@/content/site';

export function Team() {
  const { team } = useSiteContent();

  // Merge portal-published team members (including newly registered ones) with defaults.
  const members =
    team.length > 0
      ? team.map((live) => {
          const base = TEAM.find((item) => item.name === live.name);
          const initials = live.name
            .split(' ')
            .map((w) => w[0] ?? '')
            .join('')
            .slice(0, 2)
            .toUpperCase();
          const isMequannentWorku = live.name
            .toLowerCase()
            .includes('mequannent worku');
          const isCoFounder =
            isMequannentWorku ||
            live.title.toLowerCase().includes('co-founder');
          const rawRole = live.title || base?.role || 'Team Member';
          const displayRole =
            isMequannentWorku && !rawRole.toLowerCase().includes('co-founder')
              ? `Co-Founder & ${rawRole}`
              : rawRole;
          return {
            name: live.name,
            founder: base?.founder ?? (isCoFounder ? 'Co-Founder' : 'Team'),
            role: displayRole,
            skills: base?.skills ?? (live.department ? [live.department] : []),
            text: live.bio || base?.text || '',
            image: live.photo || base?.image || '',
            initials: base?.initials ?? initials,
          };
        })
      : TEAM;

  return (
    <section className="team" id="team">
      <div className="wrap head rv">
        <h2>The people behind Hibret</h2>
        <p>Builders who design, build, launch and support your systems.</p>
      </div>

      <div className="track-x" id="tx">
        {members.map((member) => (
          <article className="mem rv" key={member.name}>
            <span className="founder">{member.founder}</span>

            {member.image ? (
              // 3x4 portrait photo frame
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="mx-auto mb-3 h-[144px] w-[108px] rounded-2xl border-2 border-brand/20 object-cover shadow-sm"
                alt={member.name}
                src={member.image}
              />
            ) : (
              <div className="mx-auto mb-3 grid h-[144px] w-[108px] place-items-center rounded-2xl bg-brand text-[1.8rem] font-extrabold text-white">
                {member.initials}
              </div>
            )}

            <h3>{member.name}</h3>
            <div className="role">{member.role}</div>
            {member.skills.length > 0 ? (
              <div className="skills">
                {member.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            ) : null}
            <p>{member.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
