import { Link } from 'react-router-dom';
import './ProjectCard.css';

// project = { title, summary, cover, slug }
function ProjectCard({ project }) {
    const { title, summary, cover, slug } = project;
    return (
        <article className="project-card">
            {cover
                ? <img className="project-cover" src={cover} alt={`${title} screenshot`} />
                : <div className="project-cover placeholder">Cover</div>}
            <h3>{title}</h3>
            <p>{summary}</p>
            <Link to={`/projects/${slug}`}>View project &gt;</Link>
        </article>
    );
}
export default ProjectCard;
