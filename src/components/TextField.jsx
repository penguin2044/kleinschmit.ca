import './TextField.css';
function TextField({ id, label, value, onChange, placeholder, type = "text", full, status,message }) {
    // pass id when the same label shows up more than once on a page (e.g. repeat items)
    const fieldId = id || `${label.replace(/\s+/g, '-').toLowerCase()}-input`;
    return (
        <div className={`text-field ${full ? 'full' : ''} ${status ? status : ''}`}>
            <label htmlFor={fieldId}>
                {label}
            </label>
            <input type={type} value={value} onChange={onChange} placeholder={placeholder} id={fieldId} />
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default TextField;