import { useEffect } from 'react';
import './Toast.css';

// "✓ Published" — hides itself after `duration` ms by calling onDone
function Toast({ message, onDone, duration = 2500 }) {
    useEffect(() => {
        const t = setTimeout(() => onDone && onDone(), duration);
        return () => clearTimeout(t);
    }, [onDone, duration]);
    return <div className="toast" role="status">✓ {message}</div>;
}
export default Toast;
