import './RepeatableItem.css';

// One row in a list you can add to / remove from (services, steps, testimonials…)
function RepeatableItem({ children, onRemove }) {
    return (
        <div className="repeatable-item">
            <span className="repeatable-drag" aria-hidden="true">::</span>
            <div className="repeatable-fields">{children}</div>
            <button type="button" className="repeatable-remove" onClick={onRemove}>Remove</button>
        </div>
    );
}
export default RepeatableItem;
