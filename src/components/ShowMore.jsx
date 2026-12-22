import './ShowMore.css';

// "Show more projects ↓" — plain text link look, but a real button
function ShowMore({ label, onClick }) {
    return <button type="button" className="show-more" onClick={onClick}>{label} ↓</button>;
}
export default ShowMore;
