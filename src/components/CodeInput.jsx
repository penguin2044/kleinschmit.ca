import './CodeInput.css';
function CodeInput({label, value, onChange}){
return (
    <div className="code-input">
        <label htmlFor={`${label.replace(/\s+/g, '-').toLowerCase()}-input`}>
            {label}
        </label>
        <div className="code-boxes">
        <input type="text" inputMode="numeric" maxLength={6} autoComplete="one-time-code" value={value} onChange={onChange} id={`${label.replace(/\s+/g, '-').toLowerCase()}-input`} />
         {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="code-box">{value[i] || ''}</span>
        ))}
        </div>
    </div>
);
}
export default CodeInput;