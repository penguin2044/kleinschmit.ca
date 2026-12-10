import './CloseButton.css';
function CloseButton({ onClick }) {
    return (
        <button className="close-button pixel-brackets" aria-label="Close" onClick={onClick}>
            &times;
        </button>
    );
}
export default CloseButton;