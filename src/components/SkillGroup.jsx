import './SkillGroup.css';

// title = "Front end", skills = ['React', 'JavaScript', ...]
function SkillGroup({ title, skills = [] }) {
    return (
        <article className="skill-group">
            <h3>{title}</h3>
            <div className="skill-tags">
                {skills.map((skill) => <span key={skill} className="skill-tag">{skill}</span>)}
            </div>
        </article>
    );
}
export default SkillGroup;
