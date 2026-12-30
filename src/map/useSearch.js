import useApi from '../hooks/useApi.js';

// Map search (Figma 12): matches skills (tags) and projects.
//   skill   -> opens the Skills panel with that skill highlighted
//   project -> opens the Projects deck on that card
export default function useSearch(text) {
    const { data: tags } = useApi('/api/tags');
    const { data: projects } = useApi('/api/projects');
    const q = text.trim().toLowerCase();
    if (!q || !tags || !projects) return [];

    const allTags = Object.values(tags).flat();
    const used = (name) => projects.filter((p) => p.tags.includes(name)).length;
    const skills = allTags
        .filter((t) => t.name.toLowerCase().includes(q))
        .map((t) => {
            const n = used(t.name);
            return { text: `${t.name} · used in ${n} project${n === 1 ? '' : 's'}`, to: `/skills?skill=${encodeURIComponent(t.name)}` };
        });
    const found = projects
        .filter((p) => [p.title, p.summary || '', ...p.tags].some((s) => s.toLowerCase().includes(q)))
        .map((p) => ({ text: p.title, to: `/projects?card=${p.slug}` }));

    return [
        skills.length && { label: skills.length === 1 ? 'Skill' : 'Skills', items: skills },
        found.length && { label: 'Projects', items: found },
    ].filter(Boolean);
}
