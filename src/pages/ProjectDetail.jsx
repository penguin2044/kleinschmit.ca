import { useParams } from 'react-router-dom';
function ProjectDetail() {
    const { slug } = useParams();
    return (<h1>Project Detail: {slug}</h1>);
}
export default ProjectDetail