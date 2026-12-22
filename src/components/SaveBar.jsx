import './SaveBar.css';

function SaveBar({ dirty, onCancel, onSave }) {
    return (
        <div className="save-bar">
            {dirty && <span className="save-bar-dirty">● Unsaved changes</span>}
            <button type="button" className="save-bar-cancel" onClick={onCancel}>Cancel</button>
            <button type="button" className="save-bar-save" onClick={onSave}>Save</button>
        </div>
    );
}
export default SaveBar;
