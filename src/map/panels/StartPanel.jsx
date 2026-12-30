import { useState } from 'react';
import PixelButton from '../../components/PixelButton.jsx';
import TextField from '../../components/TextField.jsx';
import TextArea from '../../components/TextArea.jsx';
import Select from '../../components/Select.jsx';
import ChoiceTiles from '../../components/ChoiceTiles.jsx';
import Pill from '../../components/Pill.jsx';
import TestimonialCard from '../../components/TestimonialCard.jsx';
import { PlacePanel, PlaceTitle, Label } from './PlacePanel.jsx';
import useText from './useText.js';
import { E } from '../../edit/Editable.jsx';

const EMPTY = { name: '', business: '', email: '', needs: [], budget: '', timeline: '', message: '', website: '' };

// Figma 13 — Start a project at The Forks. Lands in Admin > Messages as "project request".
function StartPanel() {
    const { t, list, phone, tel } = useText();
    const [form, setForm] = useState(EMPTY);
    const [find, setFind] = useState('');
    const [send, setSend] = useState('idle');
    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
    const labels = (key) => list(key).map((o) => o.label);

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
            setForm(EMPTY);
        } catch {
            setSend('error');
        }
    }

    const options = labels('form_options');
    // search box filters the tiles, but picked ones always stay visible
    const shown = options.filter((o) => form.needs.includes(o) || o.toLowerCase().includes(find.trim().toLowerCase()));
    const pad = (n) => String(n).padStart(2, '0');
    const review = list('testimonials')[0];
    const pill = { sending: <Pill label="Sending..." status="sending" />, sent: <Pill label="Sent!" status="sent" />, error: <Pill label="Error" status="error" /> }[send];

    return (
        <PlacePanel wide photo={t('start.photo') || null} photoKey="start.photo" photoAlt="The Forks Market" photoHeight={260} caption={t('start.photo') ? null : 'Your photo of the Forks Market'}>
            <PlaceTitle eyebrow="13 // Start a project" title={<E k="start.heading" fallback="Need a website for your business?" />}
                line={<E k="start.intro" fallback="Fast, custom sites and software with an admin so you can update them yourself." multiline />} />
            <div className="place-buttons">
                <PixelButton to="/projects" label="See my work" />
                {phone && <PixelButton href={tel} label={`Call ${phone}`} />}
            </div>
            <p className="place-helper"><E k="call.helper" fallback="Rather talk than fill out a form? Just call." /></p>

            <form className="place-form" onSubmit={submit}>
                <Label right={`${form.needs.length} picked // ${pad(options.length)}`}>What do you need?</Label>
                <input className="place-search" type="search" placeholder="Search services" value={find}
                    onChange={(e) => setFind(e.target.value)} aria-label="Search services" />
                <ChoiceTiles label="" options={shown} value={form.needs} onChange={(needs) => setForm({ ...form, needs })} />
                <TextField label="Your name" value={form.name} onChange={set('name')} />
                <TextField label="Business name" value={form.business} onChange={set('business')} />
                <TextField label="Email" type="email" value={form.email} onChange={set('email')} />
                <Select label="Budget range" options={labels('budgets')} value={form.budget} onChange={set('budget')} firstOption="Pick a range" />
                <Select label="Timeline" options={labels('timelines')} value={form.timeline} onChange={set('timeline')} firstOption="Pick a timeline" />
                <TextArea label="Tell me about your business" rows={4} value={form.message} onChange={set('message')} />
                <input className="place-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true"
                    value={form.website} onChange={set('website')} />
                <button type="submit" className="pixel-button pixel-brackets full" disabled={send === 'sending'}>Send project request</button>
                {pill && <div className="place-status">{pill}{send === 'sent' && <span>Thanks! I'll get back to you soon.</span>}</div>}
            </form>
            {review && <TestimonialCard review={review} />}
        </PlacePanel>
    );
}
export default StartPanel;
