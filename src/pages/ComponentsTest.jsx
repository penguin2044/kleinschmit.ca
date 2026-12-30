import { useState } from 'react';
import { useContent } from '../context/ContentContext.jsx';
import useApi from '../hooks/useApi.js';
import Panel from '../components/Panel.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import IntroCard from '../components/IntroCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import HeaderImage from '../components/HeaderImage.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import StepCard from '../components/StepCard.jsx';
import SkillGroup from '../components/SkillGroup.jsx';
import TestimonialCard from '../components/TestimonialCard.jsx';
import ShowMore from '../components/ShowMore.jsx';
import DetailSection from '../components/DetailSection.jsx';
import Carousel from '../components/Carousel.jsx';
import AdminBar from '../components/AdminBar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import MediaTile from '../components/MediaTile.jsx';
import RepeatableItem from '../components/RepeatableItem.jsx';
import SaveBar from '../components/SaveBar.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Toast from '../components/Toast.jsx';
import TextField from '../components/TextField.jsx';
import RequestList from '../components/RequestList.jsx';
import RequestDetail from '../components/RequestDetail.jsx';
import PhotoField from '../components/PhotoField.jsx';
import ListItem from '../components/ListItem.jsx';

// Test page for every component — visit /components-test
// (sample text only, swap for real content later)
const steps = ['Learn your business', 'Map the workflow', 'Design it together', 'Build in small pieces', 'Launch and train', 'Stay on for support'];

function Block({ name, children }) {
    return (
        <section style={{ margin: '0 0 40px' }}>
            <p style={{ font: "400 10px 'Silkscreen'", color: '#5c6b75', margin: '0 0 10px' }}>{name}</p>
            {children}
        </section>
    );
}

function ComponentsTest() {
    const { content, lists, loading, error } = useContent();
    const projects = useApi('/api/projects');
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [toast, setToast] = useState(false);
    const [selected, setSelected] = useState(1);
    const [req, setReq] = useState({ name: 'Sam R.', business: "Sam's Bakery", email: 'sam@samsbakery.ca', phone: '204-555-0100', needs: ['Booking and appointments', 'Payments and invoicing'], budget: '$3k–5k', timeline: '1–2 months', message: 'Sample message from the start a project form.', status: 'New', notes: '' });

    return (
        <div style={{ padding: 32, maxWidth: 1100, background: 'var(--map-bg)' }}>
            <h1>Components test</h1>

            <Block name="Live data from the API (is the server running?)">
                {loading && <p>Loading…</p>}
                {error && <p style={{ color: '#b4463c' }}>Can't reach the API: {error.message}. Run npm run dev in the project root.</p>}
                {!loading && !error && (
                    <p>
                        {content['site.name']} · {(lists.services || []).length} services · {(lists.steps || []).length} steps · {projects.data ? projects.data.length : '…'} projects
                    </p>
                )}
                {projects.data && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                        {projects.data.map((p) => <ProjectCard key={p.slug} project={p} />)}
                    </div>
                )}
            </Block>

            <Block name="StatusBadge"><StatusBadge open text="Open now · Available for work" /></Block>
            <Block name="Panel"><Panel className="test-panel"><div style={{ padding: 24 }}>Glass panel</div></Panel></Block>
            <Block name="IntroCard">
                <IntroCard name="Jesse Kleinschmit" tagline="Full stack web dev // Winnipeg" open
                    statusText="Open now · Available for work" hint="Click a pin on the map to explore my work."
                    links={[['GitHub', 'https://github.com/penguin2044'], ['LinkedIn', 'https://www.linkedin.com/in/jessekleinschmit/'], ['Email', 'mailto:jesse@kleinschmit.ca']]} />
            </Block>
            <Block name="SearchBar (type something, click the bar to hide results)">
                <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} results={[
                    { label: 'Skill', items: [{ text: 'React · used in 3 projects', to: '/skills' }] },
                    { label: 'Projects', items: [{ text: 'E-Commerce Store', to: '/project/ecommerce' }, { text: 'News & Blog Platform', to: '/project/news' }] },
                ]} />
            </Block>
            <Block name="HeaderImage"><div style={{ width: 420 }}><HeaderImage /></div></Block>
            <Block name="ProjectCard">
                <div style={{ width: 333 }}><ProjectCard project={{ title: 'Project 1', summary: 'Short summary of the project.', slug: 'project-1' }} /></div>
            </Block>
            <Block name="ServiceCard">
                <div style={{ width: 300 }}><ServiceCard service={{ title: '"Did they pay yet?"', description: 'Invoices, deposits, Stripe or Square.', seeIn: { label: 'Handyman site', to: '/project/handyman' } }} /></div>
            </Block>
            <Block name="SkillGroup"><div style={{ width: 333 }}><SkillGroup title="Front end" skills={['React', 'JavaScript', 'HTML', 'CSS', 'Vite']} /></div></Block>
            <Block name="TestimonialCard">
                <div style={{ width: 510 }}><TestimonialCard review={{ quote: 'Jesse sat down with me, learned how I run my jobs, and built exactly what I needed.', name: 'Client name', business: 'Business name', project: { label: 'Handyman site', to: '/project/handyman' } }} /></div>
            </Block>
            <Block name="Carousel + StepCard (loops)">
                <Carousel title="How I work" items={steps} perView={4}
                    renderItem={(s) => <StepCard number={steps.indexOf(s) + 1} title={s} />} />
            </Block>
            <Block name="ShowMore"><ShowMore label="Show more projects" onClick={() => alert('show more')} /></Block>
            <Block name="DetailSection"><DetailSection number="01" title="The problem"><p>What the client was struggling with.</p></DetailSection></Block>

            <h1>Admin</h1>
            <Block name="AdminBar"><AdminBar dirty onPublish={() => setToast(true)} onDiscard={() => {}} onLogout={() => {}} /></Block>
            <Block name="Sidebar"><div style={{ height: 420, overflow: 'hidden' }}><Sidebar unread={3} onLogout={() => {}} /></div></Block>
            <Block name="DataTable">
                <DataTable
                    columns={[{ key: 'title', label: 'Title', width: '2fr' }, { key: 'status', label: 'Status' }, { key: 'updated', label: 'Updated' }]}
                    rows={[{ id: 1, title: 'E-Commerce Store', status: 'Published', updated: 'Dec 20' }, { id: 2, title: 'Handyman site', status: 'Draft', updated: 'Dec 18' }]} />
            </Block>
            <Block name="MediaTile"><MediaTile name="ecommerce-main.png" usedIn="E-Commerce Store · Main" /></Block>
            <Block name="RepeatableItem">
                <RepeatableItem onRemove={() => alert('remove')}>
                    <TextField label="Quote" value="" onChange={() => {}} />
                    <TextField label="Description" value="" onChange={() => {}} />
                </RepeatableItem>
            </Block>
            <Block name="RequestList (click a row)">
                <div style={{ width: 440 }}>
                    <RequestList selectedId={selected} onSelect={setSelected} requests={[
                        { id: 1, name: 'Sam R.', business: "Sam's Bakery", type: 'Project request', when: 'Today', status: 'New', unread: true },
                        { id: 2, name: 'Recruiter', business: '', type: 'Contact', when: 'Today', status: 'Replied' },
                        { id: 3, name: 'Mike T.', business: 'MT Trucking', type: 'Project request', when: 'Today', status: 'Won' },
                    ]} />
                </div>
            </Block>
            <Block name="RequestDetail">
                <div style={{ width: 620 }}>
                    <RequestDetail request={req} onStatusChange={(status) => setReq({ ...req, status })} onNotesChange={(notes) => setReq({ ...req, notes })} />
                </div>
            </Block>
            <Block name="PhotoField"><PhotoField label="Photo" onChoose={() => setModal(true)} /></Block>
            <Block name="ListItem (education entries)"><ListItem text="RRC Polytech — Full Stack (2026)" onRemove={() => alert('remove')} /></Block>
            <Block name="SaveBar"><SaveBar dirty onCancel={() => {}} onSave={() => setToast(true)} /></Block>
            <Block name="Modal / ConfirmModal / Toast">
                <button onClick={() => setModal(true)}>Open modal</button>{' '}
                <button onClick={() => setConfirm(true)}>Open confirm</button>{' '}
                <button onClick={() => setToast(true)}>Show toast</button>
            </Block>

            {modal && <Modal title="Add tag" onClose={() => setModal(false)}><TextField label="Tag name" value="" onChange={() => {}} /></Modal>}
            {confirm && <ConfirmModal title="Delete this message?" message="This can't be undone." onConfirm={() => setConfirm(false)} onCancel={() => setConfirm(false)} />}
            {toast && <Toast message="Published" onDone={() => setToast(false)} />}
        </div>
    );
}
export default ComponentsTest;
