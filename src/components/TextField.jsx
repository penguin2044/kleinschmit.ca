import './TextField.css';
function TextField({ label, value, onChange, placeholder, type = "text", full, status,message }) {
    return (
        <div className={`text-field ${full ? 'full' : ''} ${status ? status : ''}`}>
            <label htmlFor={`${label.replace(/\s+/g, '-').toLowerCase()}-input`}>
                {label}
            </label>
            <input type={type} value={value} onChange={onChange} placeholder={placeholder} id={`${label.replace(/\s+/g, '-').toLowerCase()}-input`} />
            {message && <span className={`message ${status}`}>{message}</span>}
        </div>
    )
}
export default TextField;