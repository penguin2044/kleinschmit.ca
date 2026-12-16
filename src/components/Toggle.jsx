import './Toggle.css';
function Toggle({ label, options, value, onChange }) {
  return (
    <div className="toggle">
      <label>{label}</label>
      <div className="toggle-track">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
export default Toggle;