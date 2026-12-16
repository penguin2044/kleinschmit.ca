import './TextArea.css';
function TextArea({ label, value, onChange, placeholder, full, status,message, rows = 4}) {
    return (
        <div className={`text-area ${full ? 'full' : ''} ${status ? status : ''}`}>
            <label htmlFor={`${label.replace(/\s+/g, '-').toLowerCase()}-textarea`}>
                {label}
            </label>
            <textarea value={value} onChange={onChange} placeholder={placeholder} id={`${label.replace(/\s+/g, '-').toLowerCase()}-textarea`} rows={rows} />
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default TextArea;