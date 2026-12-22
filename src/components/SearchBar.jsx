import { useState } from 'react';
import { Link } from 'react-router-dom';
import './SearchBar.css';

// results = [{ label: 'Skill', items: [{ text: 'React · used in 3 projects', to: '/skills' }] }, ...]
// Clicking the bar again hides the results.
function SearchBar({ value, onChange, results = [], placeholder = 'Search projects or skills' }) {
    const [open, setOpen] = useState(false);
    const showResults = open && value && results.length > 0;

    return (
        <div className="search">
            <div className="search-bar theme-glass">
            <input
                type="search"
                value={value}
                onChange={(e) => { onChange(e); setOpen(true); }}
                onClick={() => setOpen(!open)}
                placeholder={placeholder}
                aria-label="Search"
            />
            </div>
            {showResults && (
                <div className="search-results theme-glass">
                    {results.map((group, i) => (
                        <div key={group.label} className="search-group">
                            {i > 0 && <hr />}
                            <span className="search-label">{group.label}</span>
                            {group.items.map((item) => (
                                <Link key={item.text} to={item.to} onClick={() => setOpen(false)}>{item.text}</Link>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
export default SearchBar;
