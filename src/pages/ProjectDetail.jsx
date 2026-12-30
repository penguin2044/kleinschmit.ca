import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useApi from '../hooks/useApi.js';
import Gallery from '../components/Gallery.jsx';
import Lightbox from '../components/Lightbox.jsx';
import TagsRow from '../components/TagsRow.jsx';
import DetailSection from '../components/DetailSection.jsx';
import './PlainView.css';
import './ProjectDetail.css';

const SECTIONS = [
    ['problem', 'The problem'],
    ['built', 'What I built'],
    ['tech_why', 'Tech and why'],
    ['learned', 'What I learned / would change'],
];

// One project (Figma: 16b plain version; 05c lightbox).
// The map version (05b side card) comes with the map view.
function ProjectDetail(props) {
    const params = useParams();
    const slug = props.slug || params.slug; // MapView passes it in
    return <ProjectPage key={slug} slug={slug} />; // key = fresh gallery state per project
}

function ProjectPage({ slug }) {
    const { data: project, loading, error } = useApi(`/api/projects/${slug}`);
    const { data: all } = useApi('/api/projects');
    const [shot, setShot] = useState(0);
    const [open, setOpen] = useState(false);

    // next project in your chosen order (wraps back to the first)
    let next = null;
    if (all?.length > 1) {
        const i = all.findIndex((p) => p.slug === slug);
        next = all[(i + 1) % all.length];
    }

    let body;
    if (loading) body = <p className="project-note">Loading…</p>;
    else if (error || !project) body = (
        <p className="project-note">That project doesn't exist (or isn't published yet). <Link to="/plainView#projects">See all projects</Link></p>
    );
    else body = (
        <>
            <Gallery images={project.gallery} index={shot} onChange={setShot} onOpen={() => setOpen(true)} />
            <h1>{project.title}</h1>
            {project.summary && <p className="project-summary">{project.summary}</p>}
            {project.tags.length > 0 && <TagsRow tags={project.tags} />}
            <div className="project-sections">
                {SECTIONS.filter(([key]) => project[key]).map(([key, title], i) => (
                    <DetailSection key={key} number={String(i + 1).padStart(2, '0')} title={title}>{project[key]}</DetailSection>
                ))}
            </div>
            <div className="project-links">
                {project.website_url && <a href={project.website_url} target="_blank" rel="noreferrer">Website</a>}
                {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer">GitHub</a>}
                {next && <Link className="project-next" to={`/projects/${next.slug}`}>Next project: {next.title} &gt;</Link>}
            </div>
            {open && (
                <Lightbox images={project.gallery} index={shot} onChange={setShot} onClose={() => setOpen(false)} title={project.title} />
            )}
        </>
    );

    return (
        <div className="plain-bg">
            <div className="plain-page">
                <article className="plain-panel project-detail">
                    <Link className="project-back" to="/plainView#projects">&lt; Back to projects</Link>
                    {body}
                </article>
            </div>
        </div>
    );
}
export default ProjectDetail;
