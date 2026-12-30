import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useApi from '../../hooks/useApi.js';
import PixelButton from '../../components/PixelButton.jsx';
import TagsRow from '../../components/TagsRow.jsx';
import GitHubIcon from '../../components/GitHubIcon.jsx';
import './ProjectsDeck.css';

// Figma 04 — "Things I've built": a swipeable row of big project cards over the map.
function ProjectsDeck() {
    const { data: projects } = useApi('/api/projects');
    const track = useRef(null);
    const [index, setIndex] = useState(0);
    const list = projects || [];
    const pad = (n) => String(n).padStart(2, '0');
    const [params] = useSearchParams();
    const card = params.get('card'); // picked in the map search: open the deck on that card

    useEffect(() => {
        const i = list.findIndex((p) => p.slug === card);
        const el = track.current?.children[i];
        if (el) { track.current.scrollTo({ left: el.offsetLeft - track.current.offsetLeft }); setIndex(i); }
    }, [card, list.length]); // eslint-disable-line react-hooks/exhaustive-deps

    function onScroll() {
        const el = track.current;
        const card = el.firstElementChild;
        if (!card) return;
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4; // last cards can't reach the left edge
        setIndex(atEnd ? list.length - 1 : Math.min(list.length - 1, Math.round(el.scrollLeft / (card.offsetWidth + 24))));
    }
    function go(i) {
        const n = (i + list.length) % list.length; // loops round at the ends
        const card = track.current.children[n];
        if (card) track.current.scrollTo({ left: card.offsetLeft - track.current.offsetLeft, behavior: 'smooth' });
    }

    return (
        <section className="deck">
            <header className="deck-head">
                <span className="place-eyebrow">04 // Projects</span>
                <h1>Things I've built</h1>
                <p>Real projects for real businesses. Swipe through, or open one to see how it works.</p>
            </header>

            <div className="deck-track" ref={track} onScroll={onScroll}>
                {list.map((p) => (
                    <article key={p.slug} className="deck-card theme-glass">
                        <Link to={`/projects/${p.slug}`} className="deck-shot" tabIndex={-1}>
                            {p.cover ? <img src={p.cover} alt={`${p.title} screenshot`} /> : <span>Screenshot</span>}
                        </Link>
                        <div className="deck-body">
                            <h2>{p.title}</h2>
                            {p.summary && <p>{p.summary}</p>}
                            {p.tags.length > 0 && <TagsRow tags={p.tags} />}
                            <div className="deck-actions">
                                <PixelButton to={`/projects/${p.slug}`} label="View project" />
                                <PixelButton to="/start-a-project" label="Want a site like this?" />
                                <span className="deck-spacer" />
                                {p.github_url && <a className="deck-github" href={p.github_url} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a>}
                                {p.website_url && <PixelButton href={p.website_url} label="Website" />}
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            {list.length > 0 && (
                <div className="deck-bar">
                    <span className="deck-count">{pad(index + 1)} // {pad(list.length)}</span>
                    <span className="deck-dots">
                        {list.map((p, i) => (
                            <button key={p.slug} type="button" aria-label={`Project ${i + 1}`} className={i === index ? 'on' : ''} onClick={() => go(i)} />
                        ))}
                    </span>
                    <Link className="deck-list" to="/plainView#projects">View all as a list</Link>
                    <button type="button" className="deck-arrow" aria-label="Previous project" onClick={() => go(index - 1)}>&lt;</button>
                    <button type="button" className="deck-arrow" aria-label="Next project" onClick={() => go(index + 1)}>&gt;</button>
                </div>
            )}
        </section>
    );
}
export default ProjectsDeck;
