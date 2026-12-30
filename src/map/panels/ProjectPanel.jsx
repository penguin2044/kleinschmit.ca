import { useState } from 'react';
import Gallery from '../../components/Gallery.jsx';
import Lightbox from '../../components/Lightbox.jsx';
import TagsRow from '../../components/TagsRow.jsx';
import DetailSection from '../../components/DetailSection.jsx';
import PixelButton from '../../components/PixelButton.jsx';
import GitHubIcon from '../../components/GitHubIcon.jsx';
import { PlacePanel, PlaceTitle } from './PlacePanel.jsx';

const SECTIONS = [
    ['problem', 'The problem'],
    ['built', 'What I built'],
    ['tech_why', 'Tech and why'],
    ['learned', 'What I learned / would change'],
];

// Figma 05b — one project as a side card at the Manitoba Museum (map view).
// project comes from MapView (it also needs the title for the breadcrumb).
function ProjectPanel({ project, number, missing }) {
    const [shot, setShot] = useState(0);
    const [open, setOpen] = useState(false);

    if (missing) return (
        <PlacePanel wide>
            <PlaceTitle title="Project not found" line="It may have been renamed or isn't published yet." />
            <PixelButton to="/projects" label="Back to projects" full />
        </PlacePanel>
    );
    if (!project) return <PlacePanel wide><p className="place-helper">Loading…</p></PlacePanel>;

    return (
        <PlacePanel wide>
            <div className="project-panel-gallery">
                <Gallery card images={project.gallery} index={shot} onChange={setShot} onOpen={() => setOpen(true)} />
            </div>
            <PlaceTitle eyebrow={`04 // Projects // ${String(number).padStart(2, '0')}`} title={project.title} line={project.summary} />
            {project.tags.length > 0 && <TagsRow tags={project.tags} />}
            <div className="project-panel-actions">
                {project.github_url && (
                    <a className="deck-github" href={project.github_url} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a>
                )}
                {project.website_url && <PixelButton href={project.website_url} label="Website" />}
                <PixelButton to="/projects" label="Back to projects" />
            </div>
            <div className="project-panel-sections">
                {SECTIONS.filter(([key]) => project[key]).map(([key, title], i) => (
                    <DetailSection key={key} number={String(i + 1).padStart(2, '0')} title={title}>{project[key]}</DetailSection>
                ))}
            </div>
            {open && (
                <Lightbox images={project.gallery} index={shot} onChange={setShot} onClose={() => setOpen(false)} title={project.title} />
            )}
        </PlacePanel>
    );
}
export default ProjectPanel;
