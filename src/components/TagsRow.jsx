import './TagsRow.css';
import Pill from './Pill';
function TagsRow({ tags  }) {
    return (
        <div className="tags-row">
            {tags.map((tag) => (
                <Pill key={tag} label={tag} />
            ))}
        </div>
       
    );
}
export default TagsRow;