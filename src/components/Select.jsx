import './Select.css';
function Select({ label, value, onChange, options, status, message, firstOption = "Select an option" }) {
    return (
        <div className={`select ${status ? status : ''}`}>
            <label htmlFor={`${label.replace(/\s+/g, '-').toLowerCase()}-select`}>
                {label}
            </label>
            <select value={value} onChange={onChange} id={`${label.replace(/\s+/g, '-').toLowerCase()}-select`}>
                <option value="" disabled>{firstOption}</option>
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default Select;