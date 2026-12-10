import './ArrowButton.css';
function ArrowButton({ direction, onClick }) {
    const arrow = direction === 'left' ? '<' : '>';
    return (
        <button className={`arrow-button ${direction}`} aria-label={`Arrow ${direction}`} onClick={onClick}>
            {arrow}
        </button>
    );
}
export default ArrowButton;