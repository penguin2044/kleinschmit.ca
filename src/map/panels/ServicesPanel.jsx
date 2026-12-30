import PixelButton from '../../components/PixelButton.jsx';
import ServiceCard from '../../components/ServiceCard.jsx';
import TestimonialCard from '../../components/TestimonialCard.jsx';
import { PlacePanel, PlaceTitle, Divider, Label } from './PlacePanel.jsx';
import SwipeRow from './SwipeRow.jsx';
import useText from './useText.js';
import { E } from '../../edit/Editable.jsx';
import { useEdit } from '../../edit/EditContext.jsx';

// Figma 14 — Services at the Legislative Building (no photo on this one)
function ServicesPanel() {
    const { t, list, phone, tel } = useText();
    const { editing } = useEdit();
    const steps = list('steps');
    const review = list('testimonials')[0];
    return (
        <PlacePanel>
            <PlaceTitle title="Services" line={<E k="services.headline" fallback="Custom software built around how your business already works" />} />
            <div className="place-buttons">
                <PixelButton to="/start-a-project" label="Start a project" />
                {phone && <PixelButton href={tel} label={`Call ${phone}`} />}
            </div>
            <p className="place-helper"><E k="call.helper" fallback="Rather talk than fill out a form? Just call." /></p>
            <Divider />
            <SwipeRow items={list('services')} renderItem={(s) => <ServiceCard service={s} />} />
            {steps.length > 0 && (
                <>
                    <Label>How I work</Label>
                    <ol className="place-steps">
                        {steps.map((s, i) => (
                            <li key={i}><span className="place-step-n">{i + 1}</span>{s.title}</li>
                        ))}
                    </ol>
                </>
            )}
            {(editing || t('howiwork.note')) && <p className="place-small"><E k="howiwork.note" multiline /></p>}
            {review && <TestimonialCard review={review} />}
        </PlacePanel>
    );
}
export default ServicesPanel;
