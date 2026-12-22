import './StepCard.css';

// "How I work" step
function StepCard({ number, title }) {
    return (
        <article className="step-card">
            <span className="step-number">{number}</span>
            <h3>{title}</h3>
        </article>
    );
}
export default StepCard;
