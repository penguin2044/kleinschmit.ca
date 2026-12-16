import './ChoiceTiles.css';
function ChoiceTiles({ label, options, value, onChange, status,message }) {
const isSelected = (option) => value.includes(option);
    return (
        <div className={`choice-tiles  ${status ? status : ''}`}>
            <label>{label}</label>
            <div className="tiles">
                {options.map((option) => (
                    <button type="button" aria-pressed={isSelected(option)} key={option} className={`choice-tile ${isSelected(option) ? 'selected' : ''}`} onClick={() => onChange(isSelected(option) ? value.filter(o => o !== option) : [...value, option])}>
                        {option}
                    </button>
                ))}
            </div>
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default ChoiceTiles;