import { Link } from 'react-router-dom';
import './TestimonialCard.css';

// review = { quote, name, business, photo, project: { label, to } (optional) }
function TestimonialCard({ review }) {
    const { quote, name, business, photo, project } = review;
    return (
        <figure className="testimonial-card">
            <blockquote>"{quote}"</blockquote>
            <figcaption>
                {photo
                    ? <img src={photo} alt="" className="testimonial-photo" />
                    : <span className="testimonial-photo" />}
                <span className="testimonial-who">
                    <strong>{name}</strong>
                    <span>
                        {business}
                        {project && <> · <Link to={project.to}>See the project →</Link></>}
                    </span>
                </span>
            </figcaption>
        </figure>
    );
}
export default TestimonialCard;
