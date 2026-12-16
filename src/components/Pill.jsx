import './Pill.css';
function Pill({ label, status }) {
    return (
        <span className={`pill ${status}`}>
            {label}
        </span>
    );
}
export default Pill;