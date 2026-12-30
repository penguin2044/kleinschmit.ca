import PixelButton from '../../components/PixelButton.jsx';
import { PlacePanel, PlaceTitle, Directions, Divider, Label } from './PlacePanel.jsx';
import useText from './useText.js';
import { E, EPhoto } from '../../edit/Editable.jsx';

// Figma 06 — About me at St. Boniface
function AboutPanel() {
    const { t, list } = useText();
    const education = list('education');
    return (
        <PlacePanel photo={t('about.photo') || null} photoKey="about.photo" photoAlt="St. Boniface">
            <PlaceTitle title="About me" line={<E k="about.place_line" fallback="St. Boniface · Family parties with my cousins" />} />
            <Directions to="St. Boniface" />
            <Divider />
            <div className="about-intro">
                <EPhoto k="about.me_photo" inline>
                    {t('about.me_photo')
                        ? <img className="about-photo" src={t('about.me_photo')} alt="Jesse" />
                        : <div className="about-photo placeholder">Photo</div>}
                </EPhoto>
                <p className="place-text"><E k="about.text" multiline /></p>
            </div>
            {education.length > 0 && (
                <>
                    <Label>Education</Label>
                    <ul className="place-list">
                        {education.map((e, i) => <li key={i}>{e.text}</li>)}
                    </ul>
                </>
            )}
            <div className="place-buttons">
                <PixelButton to="/projects" label="See my projects" />
                <PixelButton to="/contact" label="Get in touch" />
            </div>
        </PlacePanel>
    );
}
export default AboutPanel;
