import Lines from '@/components/lines/Lines';
import { site } from '@/content/site';
import '@/components/lines/lines.css';

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const gh = 'https://github.com/yassinbehi';

/**
 * One field of lines draws the whole portfolio (see components/lines).
 * The text is ordinary pinned HTML beside it. Figures come from each project's repo.
 */
export default function Home() {
  return (
    <div className="ln">
      <div className="ln-ruler" aria-hidden />
      <Lines />
      <header>
        <a href="#cover" className="who">Yassin El Behi</a>
        <nav aria-label="Main">
          <a href="#autoprix">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section id="cover" style={{ '--len': 1.5 } as React.CSSProperties}>
          <div>
            <h1>I build web and AI products businesses actually use.</h1>
            <p>I&rsquo;m Yassin, a software engineering student and certified AI developer in Tunisia. Everything here is drawn with the same lines. Scroll and watch them work.</p>
            <p className="links"><a className="btn" href={`mailto:${site.email}`}>Email me</a><a href={site.cv} download>Download CV</a></p>
          </div>
        </section>

        <section id="autoprix" style={{ '--len': 3.6 } as React.CSSProperties}>
          <div>
            <h2>AutoPrix</h2>
            <p>A used-car marketplace for Tunisia that tells you if the price is fair. Its model says this pickup is worth 47,500 dinars. The seller wants</p>
            <p className="price"><span data-price>26,000</span></p>
            <p className="verdict"><strong data-word>Good deal</strong> <span data-gap>45.3% under the estimate</span></p>
            <p className="small">The model learned from 5,256 Tunisian listings. On 1,316 cars it had never seen, its median error was 10.3%.</p>
            <p className="links"><a href="https://autoprix.vercel.app" {...ext}>Open AutoPrix</a><a href={`${gh}/AutoPrix`} {...ext}>Read the code</a></p>
          </div>
        </section>

        <section id="claims" style={{ '--len': 2.6 } as React.CSSProperties}>
          <div>
            <h2>Claims Triage Assistant</h2>
            <p>Insurance claims arrive in a mess. This assistant reads each one, checks the coverage, flags what&rsquo;s missing or suspicious and drafts the reply. A person makes the decision.</p>
            <p className="small">20 of 20 evaluation cases triaged correctly, for $0.08 in model costs.</p>
            <p className="links"><a href={`${gh}/AI-powered-auto-insurance-claims-triage-assistant`} {...ext}>Read the code</a></p>
          </div>
        </section>

        <section id="greenhaven" style={{ '--len': 2.3 } as React.CSSProperties}>
          <div>
            <h2>GreenHaven</h2>
            <p>An online plant shop. Customers browse, search, fill a cart and check out, while the owner manages products and orders from an admin area.</p>
            <p className="small">Next.js, TypeScript and Prisma.</p>
            <p className="links"><a href={`${gh}/GreenHaven-onlineShop`} {...ext}>Read the code</a></p>
          </div>
        </section>

        <section id="medical" style={{ '--len': 2 } as React.CSSProperties}>
          <div>
            <h2>Medical practice manager</h2>
            <p>Patient records, appointments and medical files in one desktop app, with separate access for doctors and secretaries.</p>
            <p className="small">Java, Swing and MySQL.</p>
            <p className="links"><a href={`${gh}/application-de-gestion-m-dicale-pour-un-cabinet`} {...ext}>Read the code</a></p>
          </div>
        </section>

        <section id="build" style={{ '--len': 3.6 } as React.CSSProperties}>
          <div>
            <h2>What I can build for you</h2>
            <ul className="offers">
              <li data-offer className="on"><h3>Web applications</h3><p>Shops, landing pages and customer portals that load fast and work on every screen.</p></li>
              <li data-offer><h3>AI features</h3><p>Assistants that answer from your own content, and automation for repetitive work.</p></li>
              <li data-offer><h3>Dashboards</h3><p>Scattered spreadsheets turned into one clear screen your team can act on.</p></li>
            </ul>
          </div>
        </section>

        <section id="about" style={{ '--len': 2.8 } as React.CSSProperties}>
          <div>
            <h2>A student by title, a builder by practice</h2>
            <p>I study software engineering at ITBS and work as an AI and web developer intern at Neopolis Development, alongside freelance projects. I explain things in plain language, in Arabic, French or English.</p>
            <p className="small">Mostly React, Next.js, TypeScript, Python, FastAPI, SQL and the Claude API.</p>
            <p className="links"><a href={site.cv} download>Download CV</a></p>
          </div>
        </section>

        <section id="contact" className="end">
          <div>
            <h2>Have something you need built?</h2>
            <p>Tell me the problem. The first call is twenty minutes and free, then you get a written scope, a fixed price and a date.</p>
            <a className="email" data-email href={`mailto:${site.email}`}>{site.email}</a>
            <p className="links">
              <a href={site.phoneHref}>{site.phone}</a>
              <a href={site.linkedin} {...ext}>LinkedIn</a>
              <a href={site.github} {...ext}>GitHub</a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
