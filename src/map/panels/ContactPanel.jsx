import { useState } from 'react';
import TextField from '../../components/TextField.jsx';
import TextArea from '../../components/TextArea.jsx';
import Pill from '../../components/Pill.jsx';
import { PlacePanel, PlaceTitle, Directions, Divider } from './PlacePanel.jsx';
import useText from './useText.js';
import { E } from '../../edit/Editable.jsx';

const EMPTY = { name: '', email: '', message: '', website: '' };

// Figma 08 — Let's connect at Portage & Main. Sends to Admin > Messages.
function ContactPanel() {
    const { t, content, status } = useText();
    const [form, setForm] = useState(EMPTY);
    const [send, setSend] = useState('idle'); // idle | sending | sent | error
    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setSend('sending');
        try {
            const res = await fetch('/api/contact', {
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

    const pill = {
        sending: <Pill label="Sending..." status="sending" />,
        sent: <Pill label="Sent!" status="sent" />,
        error: <Pill label="Error" status="error" />,
    }[send];
    const note = { sent: t('contact.sent_message'), error: t('contact.error_message') }[send];

    return (
        <PlacePanel photo={t('contact.photo') || null} photoKey="contact.photo" photoAlt="Portage & Main">
            <PlaceTitle title={<E k="contact.heading" fallback="Let's connect" />}
                line={<><E k="contact.place_line" fallback="Portage & Main" />{status && ` · ${status}`}</>} />
            <Directions to="Portage and Main" />
            <Divider />
            <form className="place-form" onSubmit={submit}>
                <TextField label="Name" value={form.name} onChange={set('name')} />
                <TextField label="Email" type="email" value={form.email} onChange={set('email')} />
                <TextArea label="Message" rows={4} value={form.message} onChange={set('message')} />
                {/* honeypot: hidden from people, bots fill it in */}
                <input className="place-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true"
                    value={form.website} onChange={set('website')} />
                <button type="submit" className="pixel-button pixel-brackets full" disabled={send === 'sending'}>Send message</button>
                {pill && <div className="place-status">{pill}{note && <span>{note}</span>}</div>}
            </form>
            <div className="place-links">
                {content['contact.email'] && <a href={`mailto:${content['contact.email']}`}>Email</a>}
                {content['links.github'] && <a href={content['links.github']} target="_blank" rel="noreferrer">GitHub</a>}
                {content['links.linkedin'] && <a href={content['links.linkedin']} target="_blank" rel="noreferrer">LinkedIn</a>}
            </div>
        </PlacePanel>
    );
}
export default ContactPanel;
