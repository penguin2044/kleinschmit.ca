import './Select.css';
function Select({ id, label, value, onChange, options, status, message, firstOption = "Select an option" }) {
    // pass id when the same label shows up more than once on a page (e.g. repeat items)
    const fieldId = id || `${label.replace(/\s+/g, '-').toLowerCase()}-select`;
    return (
        <div className={`select ${status ? status : ''}`}>
            <label htmlFor={fieldId}>
                {label}
            </label>
            <select value={value} onChange={onChange} id={fieldId}>
                <option value="" disabled>{firstOption}</option>
                {options.map((option) => {
                    // options can be plain strings, or { value, label } when they differ
                    const o = typeof option === 'string' ? { value: option, label: option } : option;
                    return <option key={o.value} value={o.value}>{o.label}</option>;
                })}
            </select>
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default Select;