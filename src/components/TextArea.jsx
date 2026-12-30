import './TextArea.css';
function TextArea({ id, label, value, onChange, placeholder, full, status,message, rows = 4}) {
    // pass id when the same label shows up more than once on a page (e.g. repeat items)
    const fieldId = id || `${label.replace(/\s+/g, '-').toLowerCase()}-textarea`;
    return (
        <div className={`text-area ${full ? 'full' : ''} ${status ? status : ''}`}>
            <label htmlFor={fieldId}>
                {label}
            </label>
            <textarea value={value} onChange={onChange} placeholder={placeholder} id={fieldId} rows={rows} />
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default TextArea;