import { Link } from 'react-router-dom';
import Panel from '../../components/Panel.jsx';
import PixelButton from '../../components/PixelButton.jsx';
import { PlaceTitle } from './PlacePanel.jsx';
import useText from './useText.js';
import { E } from '../../edit/Editable.jsx';
import { SHOW_SEARCH } from '../places.js';
import './panels.css';

// Figma 11 — Traverse Bay easter egg card
export function TraverseCard() {
    const { t } = useText();
    return (
        <Panel className="small-card">
            {t('traverse.photo') && <img className="small-card-photo" src={t('traverse.photo')} alt="Traverse Bay" />}
            <PlaceTitle title={<E k="traverse.title" fallback="Traverse Bay" />} line={<E k="traverse.line" fallback="Summers in the kitchen" />} />
            <Link className="small-card-link" to="/">Back to Winnipeg</Link>
        </Panel>
    );
}

// Figma 15 — 404, off the edge of the map
export function NotFoundCard() {
    return (
        <Panel className="small-card">
            <h1 className="small-card-big">Error 404</h1>
            <span className="place-eyebrow"><E k="notfound.label" fallback="Page not found // Off the map" /></span>
            <p className="place-helper"><E k="notfound.text" fallback="You wandered off the edge of the map. This part of Winnipeg hasn't been drawn yet." multiline /></p>
            <div className="place-buttons">
                <PixelButton to="/" label="Back to the map" />
                {SHOW_SEARCH && <PixelButton to="/?search=1" label="Search the site" />}
            </div>
        </Panel>
    );
}
