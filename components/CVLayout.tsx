import { useLocale } from "@/i18n/LocaleContext";
import { useData } from "@/lib/useData";
import { cvDate, projectLinks } from "./ExperienceSection";
import { MusicianPortrait, MusicianTrait } from "./MusicEasterEgg";

export function CVHeader({ print = false }: { print?: boolean }) {
  const { profile } = useData();
  const { contact } = profile;
  return (
    <header className="identity">
      <div className="headshot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {print ? <img src={profile.portrait} alt="" /> : <MusicianPortrait src={profile.portrait} alt={profile.name} />}
      </div>
      <div className="headline">
        <h1>{profile.name}</h1>
        <p>{profile.title}</p>
      </div>
      <p className="intro">{profile.bio}</p>
      <div className="contacts">
        <a href={"mailto:" + contact.email}>{contact.email}</a>
        {Object.entries({ LinkedIn: contact.linkedin, GitHub: contact.github, Portfolio: contact.website })
          .map(([label, url]) => url && <a key={label} href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}
        <span>{contact.location}</span>
      </div>
    </header>
  );
}

export function CVSidebar({ part = "web" }: { part?: "web" | "compact" | "first" | "second" }) {
  const { education, certifications, languages, skills, profile, projects } = useData();
  const { locale, messages } = useLocale();
  const t = messages.cv;
  const [coding, ai, frameworks, tools] = skills;
  return (
    <aside className="credentials">
      {part !== "second" && <>
        <section>
          <h2>{t?.skills || "Tecnologías"}</h2>
          {[ai, frameworks, coding, tools].map(group => (
            <div key={group.category}>
              <h4>{group.category}</h4>
              <p>{group.items.map(item => typeof item === "string" ? item : item.name).join("\u00a0· ")}</p>
            </div>
          ))}
        </section>
        {certifications.length > 0 && <section>
          <h2>{t?.certifications || "Certificaciones"}</h2>
          {certifications.map(cert => <div key={cert.url}>
            <a className="certification" href={cert.url} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {cert.issuerLogo && <img src={cert.issuerLogo} width="21" height="21" alt="" />}
              <span>{cert.name}&nbsp;↗</span>
            </a>
          </div>)}
        </section>}
        <section>
          <h2>{t?.languages || "Idiomas"}</h2>
          {languages.map(lang => <div key={lang.language}>
            <h4>{lang.language}</h4>
            {lang.note && <p>{lang.note}</p>}
          </div>)}
        </section>
      </>}
      {part !== "first" && <>
        <section>
          <h2>{t?.education || "Formación"}</h2>
          {education.map(edu => <div key={edu.degree}>
            <h4>{edu.degree}</h4>
            <p>{edu.institution}</p>
            <p className="study-date">
              {cvDate(edu.start, locale)} – {cvDate(edu.end, locale)}
              {part === "web" && edu.id === "music" && (
                <MusicianTrait label={locale === "es" ? "Músico" : "Musician"} />
              )}
            </p>
          </div>)}
        </section>
        <section>
          <h2>{t?.achievements || "Logros"}</h2>
          {profile.achievements.map(a => <p key={a}>{a}</p>)}
        </section>
      </>}
      {part === "second" && <section>
        <h2>{t?.selected}</h2>
        {Object.values(projectLinks).flat().map(id => {
          const project = projects.find(p => p.id === id);
          return project && <div key={id}>
            <a href={profile.contact.website + "projects/#" + id}>{project.client} ↗</a>
            <p>{project.stack.slice(0, 4).join("\u00a0· ")}</p>
          </div>;
        })}
      </section>}
    </aside>
  );
}
