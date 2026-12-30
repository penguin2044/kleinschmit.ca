import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PlainView.css';
import { useContent } from '../context/ContentContext.jsx';
import useApi from '../hooks/useApi.js';
import { setView } from '../hooks/useView.js';
import PixelButton from '../components/PixelButton.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import ShowMore from '../components/ShowMore.jsx';
import Carousel from '../components/Carousel.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import StepCard from '../components/StepCard.jsx';
import SkillGroup from '../components/SkillGroup.jsx';
import TestimonialCard from '../components/TestimonialCard.jsx';
import TextField from '../components/TextField.jsx';
import TextArea from '../components/TextArea.jsx';
import Select from '../components/Select.jsx';
import ChoiceTiles from '../components/ChoiceTiles.jsx';

// The whole site on one fast page. The nav's #links jump to each section's id.
const SKILL_ORDER = ['Front end', 'Back end', 'Tools and databases'];
const PROJECTS_SHOWN = 3;
const REVIEWS_SHOWN = 2;
const EMPTY_FORM = { name: '', business: '', email: '', needs: [], budget: '', timeline: '', message: '', website: '' };

function PlainView() {
    const { content, lists, loading, error } = useContent();
    const projects = useApi('/api/projects');
    const skills = useApi('/api/tags');
    const [allProjects, setAllProjects] = useState(false);
    const [allReviews, setAllReviews] = useState(false);
    const { hash, key } = useLocation();
    useEffect(() => { setView('plain'); }, []); // project pages will open in the plain look

    // nav links like /plainView#projects: jump there (every click, once the content has loaded)
    useEffect(() => {
        if (hash && !loading && projects.data) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash, key, loading, projects.data]);

    // Start a project form
    const [form, setForm] = useState(EMPTY_FORM);
    const [send, setSend] = useState('idle'); // idle | sending | sent | error
    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setSend('sending');
        try {
            const res = await fetch('/api/project-request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            if (!res.ok) throw new Error();
            setSend('sent');
            setForm(EMPTY_FORM);
        } catch {
            setSend('error');
        }
    }

    if (loading) return <p className="plain-status">Loading…</p>;
    if (error) return <p className="plain-status">Couldn't load the site. Is the API running?</p>;

    const phone = content['contact.phone'];
    const tel = `tel:${(phone || '').replace(/\D/g, '')}`;
    const list = (key) => lists[key] || [];
    const labels = (key) => list(key).map((o) => o.label);
    const projectList = projects.data || [];
    const reviews = list('testimonials');
    const steps = list('steps');
    const sendLabel = { idle: 'Send project request', sending: 'Sending…', sent: 'Sent!', error: 'Try again' }[send];

    return (
        <div className="plain-bg">
        <div className="plain-page">
            {/* Hero */}
            <section className="plain-hero plain-panel">
                <h1>{content['site.name']}</h1>
                <p>{content['hero.line']}</p>
                <div className="plain-buttons fill">
                    <PixelButton href="#projects" label="See projects" />
                    <PixelButton href="#start-project" label="Start a project" />
                    <PixelButton to="/" label="Open the map" />
                </div>
            </section>

            {/* Projects */}
            <section id="projects" className="plain-section">
                <h2>Projects</h2>
                <div className="plain-grid three">
                    {(allProjects ? projectList : projectList.slice(0, PROJECTS_SHOWN)).map((p) => (
                        <ProjectCard key={p.slug} project={p} />
                    ))}
                </div>
                {!allProjects && projectList.length > PROJECTS_SHOWN && (
                    <ShowMore label="Show more projects" onClick={() => setAllProjects(true)} />
                )}
            </section>

            {/* Services */}
            <section id="services" className="plain-section">
                <Carousel title="Services" items={list('services')} perView={4}
                    renderItem={(s) => <ServiceCard service={s} />} />
            </section>

            {/* About */}
            <section id="about" className="plain-about plain-panel">
                <div className="plain-photo">Photo of Jesse</div>
                <div className="plain-about-text">
                    <h2>About</h2>
                    <p>{content['about.text']}</p>
                </div>
            </section>

            {/* Skills (from tags) */}
            <section id="skills" className="plain-section">
                <h2>Skills</h2>
                <div className="plain-grid three">
                    {SKILL_ORDER.filter((g) => skills.data && skills.data[g]).map((group) => [group, skills.data[group]]).map(([group, tags]) => (
                        <SkillGroup key={group} title={group} skills={tags.map((t) => t.name)} />
                    ))}
                </div>
            </section>

            {/* How I work */}
            <section id="how-i-work" className="plain-section">
                <Carousel title="How I work" items={steps} perView={4}
                    renderItem={(s) => <StepCard number={steps.indexOf(s) + 1} title={s.title} />} />
            </section>

            {/* Testimonials */}
            {reviews.length > 0 && (
                <section id="testimonials" className="plain-section">
                    <h2>What clients say</h2>
                    <div className="plain-grid two">
                        {(allReviews ? reviews : reviews.slice(0, REVIEWS_SHOWN)).map((r, i) => (
                            <TestimonialCard key={i} review={r} />
                        ))}
                    </div>
                    {!allReviews && reviews.length > REVIEWS_SHOWN && (
                        <ShowMore label="Show more reviews" onClick={() => setAllReviews(true)} />
                    )}
                </section>
            )}

            {/* Start a project */}
            <section id="start-project" className="plain-section plain-form-section plain-panel">
                <h2>{content['start.heading']}</h2>
                <p className="plain-sub">{content['start.subline']}</p>

                {send === 'sent' ? (
                    <p className="plain-sent">Thanks! I'll get back to you soon.</p>
                ) : (
                    <form className="plain-form" onSubmit={submit}>
                        <div className="plain-row three">
                            <TextField label="Your name" value={form.name} onChange={set('name')} />
                            <TextField label="Business name" value={form.business} onChange={set('business')} />
                            <TextField label="Email" type="email" value={form.email} onChange={set('email')} />
                        </div>
                        <ChoiceTiles label="What do you need?" options={labels('form_options')}
                            value={form.needs} onChange={(needs) => setForm({ ...form, needs })} />
                        <div className="plain-row two">
                            <Select label="Budget range" options={labels('budgets')} value={form.budget}
                                onChange={set('budget')} firstOption="Pick a range" />
                            <Select label="Timeline" options={labels('timelines')} value={form.timeline}
                                onChange={set('timeline')} firstOption="Pick a timeline" />
                        </div>
                        <TextArea label="Tell me about your business" rows={4}
                            value={form.message} onChange={set('message')} />

                        {/* honeypot: hidden from people, bots fill it in */}
                        <input className="plain-honeypot" tabIndex={-1} autoComplete="off"
                            value={form.website} onChange={set('website')} aria-hidden="true" />

                        <div className="plain-buttons fill">
                            <button type="submit" className="pixel-button pixel-brackets" disabled={send === 'sending'}>
                                {sendLabel}
                            </button>
                            {phone && <PixelButton href={tel} label={`Call ${phone}`} />}
                        </div>
                        {send === 'error' && <p className="plain-error">Something went wrong. Check your name, email and message, then try again.</p>}
                    </form>
                )}
                <p className="plain-helper">{content['call.helper']}</p>
            </section>

            {/* Contact */}
            <section id="contact" className="plain-section plain-panel plain-contact">
                <h2>Contact</h2>
                <div className="plain-buttons fill">
                    {phone && <PixelButton href={tel} label={`Call ${phone}`} />}
                    <PixelButton href={`mailto:${content['contact.email']}`} label="Email" />
                </div>
                <p className="plain-helper">{content['call.helper']}</p>
            </section>
        </div>
        </div>
    );
}
export default PlainView;
