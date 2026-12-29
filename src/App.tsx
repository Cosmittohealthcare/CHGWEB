import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Crosshair,
  FileCheck2,
  HeartPulse,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  X,
} from 'lucide-react';

type TurnstileApi = {
  render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'error-callback'?: () => void; 'expired-callback'?: () => void }) => string;
  remove?: (widgetId: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi; } }

const phone = '+1 917-764-5593';
const email = 'info@cosmittohealthcare.com';
const heroImage = 'https://images.pexels.com/photos/4930705/pexels-photo-4930705.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

type Route = 'home' | 'about' | 'nursing' | 'allied-health' | 'staffing' | 'employers' | 'candidates' | 'contact' | 'apply' | 'privacy' | 'terms';

const routeLabels: Record<Route, string> = {
  home: 'Home', about: 'About', nursing: 'Nursing', 'allied-health': 'Allied Health', staffing: 'Staffing Solutions', employers: 'Employers', candidates: 'Candidates', contact: 'Contact', apply: 'Apply Now', privacy: 'Privacy', terms: 'Terms',
};

function getRoute(): Route {
  const value = window.location.pathname.replace(/^\//, '').replace(/\/$/, '') as Route;
  return value && routeLabels[value] ? value : 'home';
}

function go(path: string) {
  window.history.pushState({}, '', path === 'home' ? '/' : `/${path}`);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function Logo({ light = false }: { light?: boolean }) {
  return <button className={`logo ${light ? 'logo-light' : ''}`} onClick={() => go('home')} aria-label="Cosmitto Healthcare home">
    <img className="brand-logo" src="/images/Logo.jpg" alt="Cosmitto Healthcare" />
  </button>;
}

function Button({ children, onClick, variant = 'primary', type = 'button' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'outline' | 'dark'; type?: 'button' | 'submit' }) {
  return <button type={type} className={`button button-${variant}`} onClick={onClick}>{children}<ArrowRight size={16} /></button>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const nav: Route[] = ['home', 'about', 'nursing', 'allied-health', 'staffing', 'employers', 'candidates', 'contact'];
  return <header className="site-header">
    <div className="header-inner">
      <Logo />
      <nav className={open ? 'nav-open' : ''}>
        {nav.map((item) => <button key={item} className="nav-link" aria-current={getRoute() === item ? 'page' : undefined} onClick={() => { go(item); setOpen(false); }}>{routeLabels[item]}</button>)}
        <div className="nav-actions"><Button onClick={() => { go('employers'); setOpen(false); }}>Request Staffing</Button><button className="nav-apply" onClick={() => { go('apply'); setOpen(false); }}>Apply Now</button></div>
      </nav>
      <a className="header-phone" href={`tel:${phone}`}><Phone size={15} /> {phone}</a>
      <button className="menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}

function Eyebrow({ children }: { children: ReactNode }) { return <div className="eyebrow"><span />{children}</div>; }
function SectionHeading({ eyebrow, title, copy, align = 'left' }: { eyebrow: string; title: string; copy?: string; align?: 'left' | 'center' }) { return <div className={`section-heading align-${align}`}><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{copy && <p>{copy}</p>}</div>; }

function Footer() {
  return <footer className="footer"><div className="container footer-top"><div className="footer-brand"><Logo light /><p>Specialized clinical staffing solutions for healthcare organizations across the United States.</p><a className="footer-phone" href={`tel:${phone}`}><Phone size={16} /> {phone}</a><a className="footer-email" href={`mailto:${email}`}>{email}</a><p className="footer-hq">Headquarters: San Antonio, TX</p></div><div><h4>Navigate</h4><div className="footer-links">{(['home', 'about', 'nursing', 'allied-health', 'staffing', 'employers', 'candidates', 'contact', 'privacy', 'terms'] as Route[]).map((item) => <button key={item} onClick={() => go(item)}>{routeLabels[item]}</button>)}</div></div><div className="footer-action"><h4>Have a staffing need?</h4><p>Tell us what coverage looks like for your organization.</p><Button variant="outline" onClick={() => go('employers')}>Request Staffing</Button></div></div><div className="container footer-bottom"><span>© 2027 Cosmitto Healthcare</span><div><button onClick={() => go("privacy")}>Privacy</button><button onClick={() => go("terms")}>Terms</button><a href="https://www.linkedin.com/company/cosmitto-healthcare-group/" target="_blank" rel="noreferrer">LinkedIn</a></div></div></footer>;
}

function PageShell({ children }: { children: ReactNode }) { return <><Header /><main>{children}</main><Footer /></>; }

function RecruitmentModels() {
  const models = [
    ['PRN Staffing','Flexible, as-needed clinical coverage for short-notice shifts and changing patient demand.'],
    ['Per Diem Staffing','Shift-based staffing support for planned absences, fluctuating census and supplemental coverage.'],
    ['Contract Staffing','Qualified professionals for defined-term assignments and ongoing workforce requirements.'],
    ['Travel Staffing','Travel professionals for temporary assignments across eligible US markets.'],
    ['Permanent Staffing','Direct-hire recruitment connecting healthcare organizations with qualified Nursing & Allied Health professionals for long-term roles.'],
    ['Temporary Staffing','Short-term staffing support for vacancies, leave coverage and periods of increased demand.'],
    ['Locum Staffing','Locum recruitment support for eligible clinical roles and assignment requirements.']
  ];
  const [active,setActive] = useState(0);
  return <section className="section solutions-section"><div className="container"><SectionHeading eyebrow="Recruitment solutions" title="Seven ways to strengthen your workforce" copy="Choose the staffing model that fits your clinical requirement."/><div className="recruitment-tabs" role="tablist" aria-label="Staffing models">{models.map(([name],i)=><button key={name} role="tab" aria-selected={active===i} className={active===i?'active':''} onClick={()=>setActive(i)}>{name}</button>)}</div><article className="recruitment-detail"><span className="recruitment-index">0{active+1} / 07</span><h3>{models[active][0]}</h3><p>{models[active][1]}</p><Button onClick={()=>go('employers')}>Request Staffing</Button></article></div></section>;
}

function Home() {
  const values = [
    [Crosshair, 'Hard-to-Fill Coverage', 'Support for difficult clinical staffing requirements and challenging vacancies.'],
    [ShieldCheck, 'Qualified Professionals', 'Fully credentialed and thoroughly vetted clinical professionals.'],
    [Clock3, 'Flexible Staffing', 'PRN, per diem, contract, travel, permanent, temporary and locum staffing options.'],
    [HeartPulse, 'Responsive Support', 'Staffing support designed around changing healthcare requirements.'],
  ];
  return <PageShell><section className="hero"><div className="container hero-grid"><div className="hero-copy"><Eyebrow>Nationwide clinical staffing partner</Eyebrow><h1>Nursing & Allied Health staffing, <em>nationwide.</em></h1><p>Cosmitto Healthcare supports healthcare organizations nationwide with credentialed RNs, LVNs, CNAs and Allied Health professionals across PRN, per diem, contract, travel, permanent, temporary and locum staffing.</p><div className="hero-actions"><Button onClick={() => go('employers')}>Request Staffing</Button><Button variant="outline" onClick={() => go('apply')}>Apply Now</Button></div><a className="hero-phone" href={`tel:${phone}`}><span><Phone size={17} /></span><div><small>Talk with our team</small><strong>{phone}</strong></div></a></div><div className="hero-visual"><div className="hero-image"><img src={heroImage} alt="Nurse in a hospital corridor" /></div><div className="hero-note"><div className="note-icon"><FileCheck2 size={20} /></div><div><strong>Credentialed professionals</strong><span>Prepared for your standards</span></div></div><div className="hero-circle" /></div></div></section><section className="section photo-gallery-section"><div className="container"><SectionHeading eyebrow="People behind patient care" title="Nursing & Allied Health professionals who make a difference." copy="Clinical teams, hospital environments and the people who keep care moving." align="center"/><div className="photo-gallery"><figure className="photo-large"><img src="https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Healthcare professional in a modern clinical environment"/><figcaption>Clinical expertise</figcaption></figure><figure><img src="https://images.pexels.com/photos/7659567/pexels-photo-7659567.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Nurse providing patient care"/><figcaption>Patient-centered care</figcaption></figure><figure><img src="https://images.pexels.com/photos/6129681/pexels-photo-6129681.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Healthcare team collaborating"/><figcaption>Collaborative teams</figcaption></figure><figure><img src="https://images.pexels.com/photos/4173251/pexels-photo-4173251.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Clinical professional working in a hospital"/><figcaption>Hospital environments</figcaption></figure></div></div></section><section className="trust-strip"><div className="container trust-inner"><span>Specialized support for</span><strong>Hospitals</strong><strong>Healthcare systems</strong><strong>Clinical leaders</strong><strong>Regional & rural organizations</strong></div></section><section className="section values-section"><div className="container"><SectionHeading eyebrow="Why Cosmitto" title="Clinical staffing support built around your needs" copy="When coverage is critical, your staffing partner should be responsive, precise and easy to work with." align="center" /><div className="value-grid">{values.map(([Icon, title, copy]) => <article className="value-card" key={title as string}><div className="card-icon"><Icon size={22} /></div><h3>{title as string}</h3><p>{copy as string}</p><ArrowRight className="card-arrow" size={18} /></article>)}</div></div></section><section className="section split-section"><div className="container split-grid"><div className="split-art"><div className="art-panel"><Stethoscope size={36} /><span>Clinical<br />confidence</span></div><div className="art-stat"><strong>US</strong><span>Nationwide coverage</span></div></div><div className="split-copy"><Eyebrow>One focused partner</Eyebrow><h2>People who understand the pace of healthcare.</h2><p>Staffing challenges do not wait. Cosmitto helps healthcare organizations access qualified professionals for hard-to-fill requisitions, core staffing coverage and additional clinical support.</p><div className="check-list"><span><Check size={15} /> Thoroughly vetted professionals</span><span><Check size={15} /> Flexible staffing models</span><span><Check size={15} /> Support across markets nationwide</span></div><Button onClick={() => go('about')}>Learn about Cosmitto</Button></div></div></section><RecruitmentModels /><section className="section clinical-section"><div className="container"><SectionHeading eyebrow="Clinical professionals" title="Qualified professionals across the clinical spectrum" copy="Cosmitto works to match healthcare organizations with qualified professionals aligned with their clinical and staffing requirements." align="center" /><div className="clinical-grid">{[['Registered Nurses', 'RNs for acute, specialty and general clinical environments.'], ['LVNs', 'Licensed vocational nurses for dependable clinical support.'], ['CNAs / Care Aides', 'Care aides prepared to support patient care operations.'], ['Allied Health Professionals', 'Allied health coverage tailored to your requirements.']].map(([title, copy]) => <article className="clinical-card" key={title}><div className="card-icon"><HeartPulse size={22} /></div><h3>{title}</h3><p>{copy}</p></article>)}</div><div className="rn-specialty"><div className="rn-specialty-head"><Eyebrow>RN specialties</Eyebrow><h3>Clinical specialties that keep care moving.</h3><p>Registered nurse capabilities aligned with the needs of your organization.</p></div><div className="specialty-list rn-list">{['ICU / Critical Care', 'ER / Emergency', 'Med-Surg', 'Telemetry', 'OR / Perioperative', 'Cath Lab', 'Progressive Care', 'Step-Down', 'Behavioral Health', 'Women’s & Children’s', 'NICU', 'Acute Care', 'PACU', 'Oncology'].map((item) => <span key={item}><Check size={15} />{item}</span>)}</div></div></div></section><section className="section standards-section"><div className="container"><SectionHeading eyebrow="Our standards" title="The right professional. The right requirements. The right fit." copy="Every staffing request is considered in context: clinical specialty, experience, assignment details, facility expectations and applicable state requirements." align="center"/><div className="standards-grid"><article><div className="card-icon"><ShieldCheck size={22}/></div><h3>Credential-focused review</h3><p>Professional qualifications and assignment requirements are reviewed as part of the candidate and facility matching process.</p></article><article><div className="card-icon"><FileCheck2 size={22}/></div><h3>Facility-aligned readiness</h3><p>Credentialing documentation and onboarding expectations are coordinated against the client’s requirements.</p></article><article><div className="card-icon"><HeartPulse size={22}/></div><h3>Clinical fit</h3><p>Role, specialty, experience and care environment are considered when discussing staffing options.</p></article></div><p className="standards-note">Specific checks, clearances, licenses and onboarding steps vary by role, state and facility. Assignment confirmation is subject to applicable requirements and client approval.</p></div></section><section className="hard-fill-section"><div className="container hard-fill-inner"><Eyebrow>Hard-to-fill coverage</Eyebrow><h2>When the position is hard to fill, we help find the coverage.</h2><p>Cosmitto focuses on helping healthcare organizations address difficult-to-fill clinical requirements, supplemental staffing needs and urgent coverage requirements across the United States.</p><Button onClick={() => go('employers')}>Tell Us What You Need</Button></div></section><section className="texas-banner"><div className="container texas-grid"><div><Eyebrow>Nationwide reach</Eyebrow><h2>Supporting healthcare organizations nationwide.</h2><p>Cosmitto provides clinical staffing support throughout the United States, including major healthcare markets and regional and rural communities.</p><Button variant="outline" onClick={() => go('employers')}>Tell us what you need</Button></div><div className="texas-mark nationwide-mark"><span>US</span><small>ONE NATIONWIDE STAFFING PARTNER</small><div className="map-line line-one" /><div className="map-line line-two" /><div className="map-line line-three" /></div></div></section><section className="section final-cta"><div className="container final-cta-inner"><div><Eyebrow>For healthcare organizations</Eyebrow><h2>Let's solve your next staffing challenge.</h2></div><Button onClick={() => go('employers')}>Request Staffing</Button></div></section></PageShell>;
}

function InnerHero({ eyebrow, title, copy, children }: { eyebrow: string; title: string; copy: string; children?: ReactNode }) { return <section className="inner-hero"><div className="container inner-hero-grid"><div><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{copy}</p>{children}</div><div className="inner-hero-accent"><img src="https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="Healthcare professionals collaborating in a clinical setting"/><span>People-first<br/>clinical staffing</span></div></div></section>; }

function About() { return <PageShell><InnerHero eyebrow="About Cosmitto" title="A specialized Nursing & Allied Health staffing partner." copy="Cosmitto Healthcare connects healthcare organizations with qualified clinical professionals through focused staffing support, thoughtful vetting and responsive service." /><section className="section"><div className="container narrow-copy"><Eyebrow>How we work</Eyebrow><h2>Built for the realities of clinical operations.</h2><p>Healthcare staffing requires more than filling a schedule. It requires understanding clinical needs, credentialing expectations and the urgency behind each request. Cosmitto is headquartered in San Antonio, Texas, supporting healthcare organizations nationwide.</p><div className="about-pillars">{[['01', 'Clinical staffing', 'Access the nursing and allied health professionals your organization needs.'], ['02', 'Credentialing & vetting', 'Candidate review and credentialing coordination aligned with the role, facility requirements and applicable state standards.'], ['03', 'Responsive support', 'A focused staffing partner for difficult requisitions, supplemental coverage and ongoing workforce needs.']].map(([n, t, c]) => <div key={n}><span>{n}</span><h3>{t}</h3><p>{c}</p></div>)}</div></div></section><section className="dark-panel"><div className="container dark-panel-grid"><div><Eyebrow>Our focus</Eyebrow><h2>Flexible staffing for a changing healthcare landscape.</h2></div><div className="check-list light-check"><span><Check size={15} /> Hard-to-fill clinical requirements</span><span><Check size={15} /> Supplemental and core coverage</span><span><Check size={15} /> PRN, per diem, contract, travel, permanent, temporary and locum</span><span><Check size={15} /> Healthcare organizations across the United States</span></div></div></section><section className="section standards-section"><div className="container"><SectionHeading eyebrow="Our standards" title="A clear, assignment-led approach." copy="We align candidate discussions and onboarding coordination with the position, the facility and the applicable state requirements."/><div className="standards-grid"><article><h3>Understand the requirement</h3><p>Role, specialty, schedule, location and start-date expectations.</p></article><article><h3>Review candidate fit</h3><p>Relevant qualifications, experience and required documentation.</p></article><article><h3>Coordinate readiness</h3><p>Facility-specific onboarding and applicable licensing requirements.</p></article></div></div></section></PageShell>; }

function Nursing() { return <PageShell><InnerHero eyebrow="Nursing staffing" title="Nursing staffing for healthcare organizations nationwide." copy="From core coverage to difficult-to-fill specialty requirements, Cosmitto helps organizations connect with qualified nurses when they need additional support."><Button onClick={() => go('employers')}>Request Nursing Staffing</Button></InnerHero><section className="section"><div className="container"><SectionHeading eyebrow="Nursing professionals" title="Qualified nursing coverage, thoughtfully matched." copy="Our nursing focus includes RNs, LVNs and CNAs / Care Aides, with specialty capabilities aligned to each organization’s requirements." /><div className="professional-grid">{[['Registered Nurses', 'RN coverage across acute, critical care and specialty environments.'], ['LVNs', 'Licensed vocational nurses for dependable clinical support.'], ['CNAs & Care Aides', 'Patient care support aligned with facility requirements.']].map(([title, copy]) => <article key={title}><div className="card-icon"><Stethoscope size={22} /></div><h3>{title}</h3><p>{copy}</p></article>)}</div><div className="specialty-block"><div><Eyebrow>RN capabilities</Eyebrow><h2>Clinical specialties that keep care moving.</h2></div><div className="specialty-list">{['ICU / Critical Care', 'ER / Emergency', 'Med-Surg', 'Telemetry', 'Acute Care', 'OR / Perioperative', 'Cath Lab', 'Behavioral Health', 'Women’s & Children’s', 'NICU'].map((item) => <span key={item}><Check size={15} />{item}</span>)}</div></div></div></section><section className="section light-section"><div className="container model-row"><div><Eyebrow>Staffing models</Eyebrow><h2>Choose the model that fits your need.</h2></div><div className="model-list">{['PRN', 'Per Diem', 'Contract', 'Travel', 'Permanent', 'Temporary', 'Locum'].map((m) => <button key={m} onClick={() => go('employers')}>{m}<ArrowRight size={16} /></button>)}</div></div></section></PageShell>; }

function AlliedHealth() { return <PageShell><InnerHero eyebrow="Allied health" title="Allied health staffing support." copy="Cosmitto supports healthcare organizations seeking qualified Allied Health professionals, with disciplines matched to each facility’s clinical requirements."><Button onClick={() => go('employers')}>Request Allied Health Staffing</Button></InnerHero><section className="section"><div className="container allied-content"><div className="allied-callout"><img className="allied-photo" src="https://images.pexels.com/photos/7659567/pexels-photo-7659567.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Healthcare professional providing patient care"/><UsersRound size={30} /><h2>Tell us about the care environment.</h2><p>Every organization has different clinical requirements. Share the specialty, schedule and coverage need, and our team can help explore the right staffing approach.</p><Button onClick={() => go('employers')}>Start a conversation</Button></div><div><Eyebrow>A considered approach</Eyebrow><h2>Specific to your organization. Responsive to your needs.</h2><p>We do not take a one-size-fits-all approach to allied health staffing. Cosmitto can discuss specific disciplines, credentialing expectations, assignment details and timing as part of your request.</p><div className="check-list"><span><Check size={15} /> Respiratory Therapy</span><span><Check size={15} /> Medical Laboratory</span><span><Check size={15} /> Imaging & Radiology</span><span><Check size={15} /> Physical & Occupational Therapy</span><span><Check size={15} /> Speech-Language Pathology</span><span><Check size={15} /> Other client-defined clinical disciplines</span></div></div></div></section></PageShell>; }

function Employers() { return <PageShell><InnerHero eyebrow="For employers" title="Reliable clinical staffing support for healthcare organizations nationwide." copy="Whether you need core coverage, a difficult requisition filled or additional support on short notice, Cosmitto is ready to understand the requirement." /><section className="section employer-section"><div className="container employer-grid"><div className="employer-info"><Eyebrow>Where we can help</Eyebrow><h2>Staffing support that meets the moment.</h2><p>We work with healthcare decision-makers across nursing, HR, talent acquisition and clinical operations.</p><div className="employer-needs">{['Core coverage', 'Hard-to-fill requisitions', 'Supplemental staffing', 'Last-minute requirements', 'Per diem staffing', 'Travel, locum & contract'].map((x) => <span key={x}><Check size={15} />{x}</span>)}</div><div className="audience"><small>For</small><p>Chief Nursing Officers · Directors of Nursing · Clinical Directors · HR & Talent Acquisition · Medical Staff Services · Rehabilitation & Perioperative leadership</p></div></div><RequestForm /></div></section></PageShell>; }


function TurnstileField() {
  const id = useId();
  const [token, setToken] = useState('');
  useEffect(() => {
    let widgetId: string | undefined;
    let cancelled = false;
    const renderWidget = () => {
      const container = document.getElementById(`turnstile-${id}`);
      if (cancelled || !container || !window.turnstile) return;
      widgetId = window.turnstile.render(container, {
        sitekey: '0x4AAAAAAHIIj0ATfFdQA84q',
        callback: setToken,
        'error-callback': () => setToken(''),
        'expired-callback': () => setToken(''),
      });
    };
    if (window.turnstile) renderWidget();
    else {
      let script = document.querySelector<HTMLScriptElement>('script[data-cosmitto-turnstile]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.cosmittoTurnstile = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget, { once: true });
    }
    return () => {
      cancelled = true;
      if (widgetId) window.turnstile?.remove?.(widgetId);
    };
  }, [id]);
  return <div className="turnstile-field"><div id={`turnstile-${id}`} /><input type="hidden" name="cf-turnstile-response" value={token} /></div>;
}

async function emailForm(e: FormEvent<HTMLFormElement>, kind: 'employer' | 'candidate' | 'contact') {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  data.set('kind', kind);
  const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  if (submitButton) { submitButton.disabled = true; submitButton.dataset.originalText = submitButton.textContent || ''; submitButton.textContent = 'Submitting…'; }
  try {
    const response = await fetch('https://cosmitto-site-api-preview.george-df3.workers.dev/submit', { method: 'POST', body: data });
    const result = await response.json() as { message?: string; error?: string };
    if (!response.ok) throw new Error(result.error || 'Submission failed.');
    window.alert(result.message || 'Your submission has been sent to Cosmitto Healthcare.');
    form.reset();
  } catch (error) {
    window.alert(error instanceof Error ? error.message : 'We could not submit your information. Please email info@cosmittohealthcare.com.');
  } finally {
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = submitButton.dataset.originalText || 'Submit'; }
  }
}

function RequestForm() { return <form className="form-card" onSubmit={(e) => emailForm(e, "employer")}><input className="form-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><div className="form-card-head"><Eyebrow>Request staffing</Eyebrow><h2>Tell us what you need.</h2><p>Share the role, specialty, location, staffing model and expected start date. A member of our team can review the requirement and follow up.</p></div><div className="form-grid"><Field label="Name" required /><Field label="Job Title" /><Field label="Organization" required /><Field label="Work Email" type="email" required /><Field label="Phone" type="tel" required /><Field label="Clinical Staffing Need" required /><Field label="Clinical Specialty" /><Field label="Number of Professionals Needed" type="number" /><Select label="Staffing Model" options={['PRN', 'Per Diem', 'Contract', 'Travel', 'Permanent', 'Temporary', 'Locum']} /><Field label="Required Start Date" type="date" /><Field label="Additional Information" textarea /></div><TurnstileField /><Button type="submit">Request Staffing Support</Button><small className="form-note">Your staffing request is submitted directly to Cosmitto Healthcare for review.</small></form>; }

function Candidates() { return <PageShell><InnerHero eyebrow="For candidates" title="Your next healthcare opportunity starts here." copy="Cosmitto connects qualified healthcare professionals with staffing opportunities across the United States. Explore a staffing model that fits where you are now."><Button onClick={() => go('apply')}>Apply Now</Button></InnerHero><section className="section"><div className="container candidate-content"><div><SectionHeading eyebrow="For healthcare professionals" title="A clearer path to your next assignment." copy="Whether you are actively looking or exploring your next move, Cosmitto welcomes credentialed RNs, LVNs, CNAs / Care Aides and Allied Health professionals interested in PRN, per diem, contract, travel, permanent, temporary and locum opportunities." /><Button onClick={() => go('apply')}>Start your application</Button></div><div className="candidate-roles">{['Registered Nurses', 'LVNs', 'CNAs / Care Aides', 'Allied Health Professionals'].map((role, i) => <div key={role}><span>0{i + 1}</span><h3>{role}</h3><ArrowRight size={18} /></div>)}</div></div></section><section className="section candidate-band"><div className="container"><Eyebrow>Staffing models</Eyebrow><h2>Find the flexibility that works for you.</h2><div className="model-chips"><span>PRN</span><span>Per Diem</span><span>Contract</span><span>Travel</span><span>Permanent</span><span>Temporary</span><span>Locum</span></div></div></section></PageShell>; }


function Staffing() { return <PageShell><InnerHero eyebrow="Staffing solutions" title="Flexible Nursing & Allied Health staffing models." copy="Cosmitto supports healthcare organizations with flexible clinical recruitment for immediate coverage, planned assignments and long-term hiring needs." /><RecruitmentModels /><section className="section"><div className="container narrow-copy"><Eyebrow>Clinical scope</Eyebrow><h2>Credentialed professionals for defined clinical requirements.</h2><p>Our focus includes credentialed RNs, LVNs, CNAs / Care Aides and Allied Health professionals. Specialty, location, schedule and assignment availability are reviewed against applicable state licensing, credentialing and client requirements.</p><div className="check-list"><span><Check size={15}/> Nursing & Allied Health</span><span><Check size={15}/> PRN, per diem and contract coverage</span><span><Check size={15}/> Travel, locum and permanent recruitment</span><span><Check size={15}/> Temporary and hard-to-fill requirements</span></div><Button onClick={() => go('employers')}>Discuss a staffing requirement</Button></div></section></PageShell>; }

function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const privacy = kind === 'privacy';
  return <PageShell><InnerHero eyebrow={privacy ? 'Privacy' : 'Website terms'} title={privacy ? 'Privacy notice.' : 'Website terms of use.'} copy={privacy ? 'How Cosmitto Healthcare handles information submitted through this website.' : 'The terms that apply when you access and use the Cosmitto Healthcare website.'} /><section className="section"><div className="container legal-copy">
    {privacy ? <>
      <p className="legal-updated">Last updated: December 29, 2026</p>
      <h2>Information you provide</h2><p>Information submitted through the website forms is transmitted to Cosmitto Healthcare for the purpose of responding to staffing requests, general inquiries and candidate applications. If you submit a candidate application, please email your resume separately to info@cosmittohealthcare.com. Resume documents are handled through the company’s email and recruitment processes.</p>
      <h2>Candidate information and retention</h2><p>We use application details and resumes to assess candidate suitability, communicate about opportunities and support recruitment activity. Candidate application information is retained only for as long as reasonably necessary for recruitment, legal and legitimate business purposes. You may contact info@cosmittohealthcare.com with a request concerning information you have submitted. You may contact info@cosmittohealthcare.com with a request concerning information you have submitted.</p>
      <h2>Website technology</h2><p>The website is hosted using Cloudflare. It may load fonts and illustrative healthcare photography from third-party services. Those services may process technical information such as your IP address when your browser requests their resources. Their own privacy notices apply to their services.</p>
      <h2>How to contact us</h2><p>For privacy questions or requests concerning information you have emailed to us, contact info@cosmittohealthcare.com.</p>
    </> : <>
      <p className="legal-updated">Last updated: December 29, 2026</p>
      <h2>Website information</h2><p>This website provides general information about Cosmitto Healthcare and its Nursing & Allied Health staffing services. Website content is provided for informational purposes and may be updated without notice.</p>
      <h2>Staffing inquiries and applications</h2><p>Submitting an inquiry or emailing an application does not create an employment relationship, guarantee an assignment, or establish a client staffing agreement. Opportunities and placements depend on role requirements, candidate qualifications, applicable licensing and credentialing, client approval and availability.</p>
      <h2>Accuracy and availability</h2><p>We make reasonable efforts to keep website information current, but do not guarantee that all information is complete, error-free or continuously available. Contact Cosmitto directly to confirm current service availability and requirements.</p>
      <h2>Third-party resources</h2><p>This website may include links to third-party websites or resources. Cosmitto does not control those websites and is not responsible for their content or practices.</p>
      <h2>Contact</h2><p>Questions about these terms may be sent to info@cosmittohealthcare.com.</p>
    </>}
  </div></section></PageShell>;
}

function Apply() { return <PageShell><InnerHero eyebrow="Apply now" title="Make your next move with Cosmitto." copy="Tell us about your experience and the kind of opportunity you are looking for. Our candidate team will review your application and follow up using the information provided." /><section className="section application-section"><div className="container application-grid"><div className="application-aside"><Eyebrow>Candidate application</Eyebrow><h2>Bring your experience forward.</h2><p>We welcome applications from healthcare professionals interested in opportunities across the United States.</p><div className="check-list"><span><Check size={15} /> Registered Nurses</span><span><Check size={15} /> LVNs</span><span><Check size={15} /> CNAs / Care Aides</span><span><Check size={15} /> Allied Health Professionals</span></div></div><ApplicationForm /></div></section></PageShell>; }

function ApplicationForm() { return <form className="form-card" onSubmit={(e) => emailForm(e, "candidate")}><input className="form-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><div className="form-grid"><Field label="First Name" required /><Field label="Last Name" required /><Field label="Email" type="email" required /><Field label="Phone" type="tel" required /><Field label="Profession" required /><Field label="Specialty" /><Field label="Years of Experience" type="number" /><Select label="Preferred Staffing Model" options={['PRN', 'Per Diem', 'Contract', 'Travel', 'Permanent', 'Temporary', 'Locum']} /><Field label="Preferred Work Location" /><div className="resume-instructions"><strong>Resume</strong><p>After submitting this application, email your resume to <a href={`mailto:${email}?subject=Candidate%20Application`}>{email}</a> and include your full name in the subject line.</p></div><Field label="Additional Information" textarea /></div><TurnstileField /><Button type="submit">Submit Application</Button><small className="form-note">Your application details are submitted directly to Cosmitto Healthcare. Please email your resume separately to complete your application.</small></form>; }

function Contact() { return <PageShell><InnerHero eyebrow="Contact Cosmitto" title="Let's talk about your staffing needs." copy="Whether you are planning ahead or responding to an immediate need, we would like to understand how we can support your organization." /><section className="section contact-section"><div className="container contact-grid"><div className="contact-aside"><Eyebrow>Start a conversation</Eyebrow><h2>We're here to help you find the right next step.</h2><a className="contact-number" href={`tel:${phone}`}><Phone size={20} />{phone}</a><p>For staffing requests, use the form and share as much detail as you can. For immediate questions, call our team directly.</p><div className="contact-detail"><MapPin size={18} /><span>Headquarters: San Antonio, TX · Nationwide US coverage</span></div><div className="contact-detail"><ShieldCheck size={18}/><span>Assignment availability is subject to applicable state licensing, credentialing and client requirements.</span></div><a className="contact-email" href={`mailto:${email}`}>{email}</a></div><ContactForm /></div></section></PageShell>; }
function ContactForm() { return <form className="form-card" onSubmit={(e) => emailForm(e, "contact")}><input className="form-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><div className="form-grid"><Field label="Name" required /><Field label="Organization" required /><Field label="Job Title" /><Field label="Email" type="email" required /><Field label="Phone" type="tel" /><Select label="How Can We Help?" options={['Request staffing', 'Discuss candidate opportunities', 'General question']} /><Field label="Message" textarea required /></div><TurnstileField /><Button type="submit">Contact Cosmitto</Button><small className="form-note">Your message is submitted directly to Cosmitto Healthcare.</small></form>; }
function Field({ label, type = 'text', required = false, textarea = false }: { label: string; type?: string; required?: boolean; textarea?: boolean }) { const name = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); return <label className={`field ${textarea ? 'field-full' : ''}`}><span>{label}{required && <b> *</b>}</span>{textarea ? <textarea name={name} required={required} rows={4} /> : <input name={name} type={type} required={required} />}</label>; }
function Select({ label, options }: { label: string; options: string[] }) { const name = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""); return <label className="field"><span>{label}</span><select name={name} defaultValue=""><option value="" disabled>Select one</option>{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={15} /></label>; }

export default function App() {
  const [route, setRoute] = useState<Route>(getRoute());
  useEffect(() => {
    const update = () => setRoute(getRoute());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  useEffect(() => {
    const titles: Record<Route, string> = {
      home: 'Cosmitto Healthcare | Nursing & Allied Health Staffing Nationwide',
      about: 'About Cosmitto Healthcare | Nursing & Allied Health',
      nursing: 'Nursing Staffing | RNs, LVNs & CNAs | Cosmitto Healthcare',
      'allied-health': 'Allied Health Staffing | Cosmitto Healthcare',
      staffing: 'Healthcare Staffing Solutions | PRN, Per Diem, Contract & Permanent',
      employers: 'Healthcare Employers | Request Nursing & Allied Health Staffing',
      candidates: 'Healthcare Professionals | Nursing & Allied Health Opportunities',
      apply: 'Apply Now | Cosmitto Healthcare',
      contact: 'Contact Cosmitto Healthcare | San Antonio, Texas',
      privacy: 'Privacy Policy | Cosmitto Healthcare',
      terms: 'Website Terms | Cosmitto Healthcare',
    };
    document.title = titles[route];
    const descriptions: Record<Route, string> = {
      home: 'Credentialed RNs, LVNs, CNAs and Allied Health professionals for healthcare organizations nationwide. PRN, per diem, contract, travel, permanent, temporary and locum staffing.',
      about: 'Learn about Cosmitto Healthcare, a San Antonio-based Nursing & Allied Health staffing partner supporting healthcare organizations nationwide.',
      nursing: 'Nursing staffing support for RNs, LVNs and CNAs across acute care and specialty environments. Nationwide, subject to licensing and facility requirements.',
      'allied-health': 'Allied Health staffing support across respiratory therapy, laboratory, imaging, rehabilitation and other clinical disciplines.',
      staffing: 'Explore PRN, per diem, contract, travel, permanent, temporary and locum Nursing & Allied Health staffing solutions.',
      employers: 'Request credentialed Nursing & Allied Health staffing support for your healthcare organization.',
      candidates: 'Explore Nursing & Allied Health staffing opportunities with Cosmitto Healthcare.',
      apply: 'Submit your interest in Nursing & Allied Health opportunities with Cosmitto Healthcare.',
      contact: 'Contact Cosmitto Healthcare in San Antonio, Texas about nationwide Nursing & Allied Health staffing.',
      privacy: 'Cosmitto Healthcare website privacy information.',
      terms: 'Terms governing use of the Cosmitto Healthcare website.',
    };
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'description'); document.head.appendChild(meta); }
    meta.setAttribute('content', descriptions[route]);
  }, [route]);
  const pages: Record<Route, ReactNode> = { home: <Home />, about: <About />, nursing: <Nursing />, 'allied-health': <AlliedHealth />, employers: <Employers />, candidates: <Candidates />, contact: <Contact />, apply: <Apply />, staffing: <Staffing />, privacy: <LegalPage kind="privacy" />, terms: <LegalPage kind="terms" /> };
  return pages[route];
}
