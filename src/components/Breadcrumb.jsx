import './Breadcrumb.css';
import { Link } from 'react-router-dom';
function Breadcrumb({ items }) {
    return (
        <nav className="breadcrumb" aria-label="Breadcrumb">
            {items.map((item, index) => (
                <span key={index}>
                    {item.to ? (
                        <Link to={item.to}>{item.label}</Link>
                    ) : (
                        <span aria-label={'Current page: ' + item.label}>{item.label}</span>
                    )}
                    
                    {index < items.length - 1 && <span className="breadcrumb-separator">//</span>}
                </span>
            ))} 
        </nav>
    );
}
export default Breadcrumb;