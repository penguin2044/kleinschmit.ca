import { Link } from 'react-router-dom';
import './ServiceCard.css';

// service = { title, description, seeIn: { label, to } (optional) }
function ServiceCard({ service }) {
    const { title, description, seeIn } = service;
    return (
        <article className="service-card">
            <h3>{title}</h3>
            <p>{description}</p>
            {seeIn && <Link to={seeIn.to}>See it in: {seeIn.label} →</Link>}
        </article>
    );
}
export default ServiceCard;
