import './Pill.css';
function Pill({ label }) {
    return (
        <span className="pill">
            {label}
        </span>
    );
}
export default Pill;