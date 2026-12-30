import { Fragment } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useApi from '../../hooks/useApi.js';
import { PlacePanel, PlaceTitle, Directions, Divider, Label } from './PlacePanel.jsx';
import useText from './useText.js';
import { E } from '../../edit/Editable.jsx';

const GROUPS = [['Front end', 'Front end'], ['Back end', 'Back end'], ['Tools and databases', 'Tools & databases']];

// Figma 07 — Skills at RRC Polytech. Tags come from Admin > Tags.
// Hover (or tab to) a tag to see which projects use it.
function SkillsPanel() {
    const { t } = useText();
    const { data: tags } = useApi('/api/tags');
    const { data: projects } = useApi('/api/projects');
    const [params] = useSearchParams();
    const found = params.get('skill'); // picked in the map search
    const usedIn = (name) => (projects || []).filter((p) => p.tags.includes(name));

    return (
        <PlacePanel photo={t('skills.photo') || null} photoKey="skills.photo" photoAlt="RRC Polytech">
            <PlaceTitle title="Skills" line={<E k="skills.place_line" fallback="RRC Polytech, Exchange District · Where I learned" />} />
            <Directions to="RRC Polytech Exchange District Campus" />
            <Divider />
            {GROUPS.filter(([key]) => tags?.[key]?.length).map(([key, label]) => (
                <Fragment key={key}>
                    <Label>{label}</Label>
                    <div className="skill-pills">
                        {tags[key].map((tag) => {
                            const used = usedIn(tag.name);
                            return (
                                <span key={tag.id} className={`skill-pill ${tag.name === found ? 'found' : ''}`} tabIndex={used.length ? 0 : undefined}>
                                    {tag.name}
                                    {used.length > 0 && (
                                        <span className="skill-pop" role="tooltip">
                                            <strong>{tag.name} used in:</strong>
                                            <span>
                                                {used.map((p, i) => (
                                                    <Fragment key={p.slug}>{i > 0 && ', '}<Link to={`/projects/${p.slug}`}>{p.title}</Link></Fragment>
                                                ))} →
                                            </span>
                                        </span>
                                    )}
                                </span>
                            );
                        })}
                    </div>
                </Fragment>
            ))}
        </PlacePanel>
    );
}
export default SkillsPanel;
