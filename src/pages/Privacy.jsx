import { useEffect } from 'react';
import useText from '../map/panels/useText.js';
import './PlainView.css';

// Figma 20 — Privacy policy (plain look). Text comes from Admin > Site content > Privacy policy.
function Privacy() {
    const { t } = useText();
    useEffect(() => { document.title = 'Privacy policy · Jesse Kleinschmit'; }, []);
    return (
        <div className="plain-page privacy-page">
            <article className="privacy">
                <h1>Privacy policy</h1>
                <p className="privacy-updated">Last updated: {t('privacy.updated', '—')}</p>
                <div className="privacy-text">{t('privacy.text')}</div>
            </article>
        </div>
    );
}
export default Privacy;
