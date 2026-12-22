import './DetailSection.css';

// Project detail section: "01 //  The problem" + text
function DetailSection({ number, title, children }) {
    return (
        <section className="detail-section">
            <span className="detail-number">{number} //</span>
            <h2>{title}</h2>
            <div className="detail-body">{children}</div>
        </section>
    );
}
export default DetailSection;
