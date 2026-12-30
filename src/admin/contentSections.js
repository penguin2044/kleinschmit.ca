// Every "Site content" edit page, built from this list (Figma: 10c Site content + the 10d–10u edit pages).
// fields = single values saved in site_content (key → value)
// lists  = repeatable items saved in site_lists (list key → [items])
// Field types: text, textarea, photo (image from Media), file (any upload, e.g. resume PDF), toggle, link (pick a project)

export const SECTIONS = [
    {
        group: 'Everywhere', id: 'name', name: 'Name and tagline', view: '/',
        summary: 'Name · Tagline (FULL STACK WEB DEV // WINNIPEG) · Plain view line',
        fields: [
            { key: 'site.name', label: 'Name' },
            { key: 'site.tagline', label: 'Tagline (map card)' },
            { key: 'hero.line', label: 'Plain view line' },
        ],
    },
    {
        group: 'Everywhere', id: 'availability', name: 'Availability', view: '/',
        summary: 'Open / Closed · Status text — shows on Home, Contact, Start a project',
        fields: [
            { key: 'availability.open', label: 'Status', type: 'toggle', options: [['true', 'Open'], ['false', 'Closed']] },
            { key: 'availability.open_text', label: 'Status text (open)' },
            { key: 'availability.closed_text', label: 'Status text (closed)' },
        ],
    },
    {
        group: 'Everywhere', id: 'season', name: 'Season', view: '/',
        summary: 'Auto (by date) or pin one season to test its colours and map art',
        fields: [
            { key: 'season.mode', label: 'Season', type: 'toggle',
              options: [['auto', 'Auto'], ['winter', 'Winter'], ['spring', 'Spring'], ['summer', 'Summer'], ['fall', 'Fall']] },
        ],
    },
    {
        group: 'Everywhere', id: 'contact-links', name: 'Contact links', view: '/plainView#contact',
        summary: 'Phone (Book a call) · Email · GitHub · LinkedIn · Resume PDF',
        fields: [
            { key: 'contact.phone', label: 'Phone (call button)' },
            { key: 'contact.email', label: 'Email' },
            { key: 'links.github', label: 'GitHub URL' },
            { key: 'links.linkedin', label: 'LinkedIn URL' },
            { key: 'contact.resume', label: 'Resume PDF', type: 'file' },
        ],
    },
    {
        group: 'Everywhere', id: 'footer', name: 'Footer', view: '/plainView',
        summary: '© line',
        fields: [{ key: 'footer.line', label: '© line' }],
    },
    {
        group: 'Home', id: 'intro', name: 'Intro card', view: '/',
        summary: 'Hint line (Click a pin on the map…)',
        fields: [{ key: 'intro.hint', label: 'Hint line' }],
    },
    {
        group: 'About — St. Boniface', id: 'about', name: 'About me', view: '/about',
        summary: 'Place line · Photo · About text · Education list',
        fields: [
            { key: 'about.place_line', label: 'Place line' },
            { key: 'about.photo', label: 'Header photo (St. Boniface)', type: 'photo' },
            { key: 'about.me_photo', label: 'Your photo (beside the text)', type: 'photo' },
            { key: 'about.text', label: 'About text', type: 'textarea' },
        ],
        lists: [{ key: 'education', label: 'Education', itemName: 'entry', fields: [{ name: 'text', label: 'Entry' }] }],
    },
    {
        group: 'Skills — RRC Polytech', id: 'skills', name: 'Skills page', view: '/skills',
        summary: 'Place line · Photo · (skill list comes from Tags)',
        fields: [
            { key: 'skills.place_line', label: 'Place line' },
            { key: 'skills.photo', label: 'Photo', type: 'photo' },
        ],
    },
    {
        group: 'Contact — Portage & Main', id: 'contact', name: 'Contact page', view: '/contact',
        summary: 'Heading (Let\'s connect) · Place line · Photo · Sent / error messages',
        fields: [
            { key: 'contact.heading', label: 'Heading' },
            { key: 'contact.place_line', label: 'Place line' },
            { key: 'contact.photo', label: 'Photo', type: 'photo' },
            { key: 'contact.sent_message', label: 'Sent message' },
            { key: 'contact.error_message', label: 'Error message' },
        ],
    },
    {
        group: 'Services', id: 'services', name: 'Services', view: '/services',
        summary: 'Headline · Service cards (quote, description, "See it in" link)',
        fields: [{ key: 'services.headline', label: 'Headline' }],
        lists: [{
            key: 'services', label: 'Service cards', itemName: 'service card',
            fields: [
                { name: 'title', label: 'Quote' },
                { name: 'description', label: 'Description' },
                { name: 'seeIn', label: 'See it in (optional)', type: 'link' },
            ],
        }],
    },
    {
        group: 'Services', id: 'how-i-work', name: 'How I work', view: '/services',
        summary: 'Steps (title, text) · Note (If an off-the-shelf tool…)',
        fields: [{ key: 'howiwork.note', label: 'Note', type: 'textarea' }],
        lists: [{ key: 'steps', label: 'Steps', itemName: 'step', fields: [{ name: 'title', label: 'Title' }, { name: 'text', label: 'Text' }] }],
    },
    {
        group: 'Services', id: 'testimonials', name: 'Testimonials', view: '/services',
        summary: 'Quote · Client name · Business · Linked project — shows on Services, Start, Plain view',
        lists: [{
            key: 'testimonials', label: 'Testimonials', itemName: 'testimonial',
            fields: [
                { name: 'quote', label: 'Quote', type: 'textarea' },
                { name: 'name', label: 'Client name' },
                { name: 'business', label: 'Business' },
                { name: 'project', label: 'Linked project', type: 'link' },
                { name: 'photo', label: 'Client photo (optional)', type: 'photo' },
            ],
        }],
    },
    {
        group: 'Start a project — The Forks', id: 'start', name: 'Start a project', view: '/start-a-project',
        summary: 'Heading · Sub-line · Intro text · Photo',
        fields: [
            { key: 'start.heading', label: 'Heading' },
            { key: 'start.subline', label: 'Sub-line' },
            { key: 'start.intro', label: 'Intro text', type: 'textarea' },
            { key: 'start.photo', label: 'Photo', type: 'photo' },
            { key: 'call.helper', label: 'Call helper line' },
        ],
    },
    {
        group: 'Start a project — The Forks', id: 'form-options', name: 'Project form options', view: '/start-a-project',
        summary: '"What do you need?" options · Budget ranges · Timelines',
        lists: [
            { key: 'form_options', label: '"What do you need?" options', itemName: 'option', fields: [{ name: 'label', label: 'Option' }] },
            { key: 'budgets', label: 'Budget ranges', itemName: 'budget', fields: [{ name: 'label', label: 'Budget' }] },
            { key: 'timelines', label: 'Timelines', itemName: 'timeline', fields: [{ name: 'label', label: 'Timeline' }] },
        ],
    },
    {
        group: 'Traverse Bay · Privacy · 404', id: 'traverse-bay', name: 'Traverse Bay', view: '/',
        summary: 'Place title · Line (Summers in the kitchen) · Photo',
        fields: [
            { key: 'traverse.title', label: 'Place title' },
            { key: 'traverse.line', label: 'Line' },
            { key: 'traverse.photo', label: 'Photo', type: 'photo' },
        ],
    },
    {
        group: 'Traverse Bay · Privacy · 404', id: 'privacy', name: 'Privacy policy', view: '/privacy',
        summary: 'Policy text · Last updated date',
        fields: [
            { key: 'privacy.text', label: 'Policy text', type: 'textarea' },
            { key: 'privacy.updated', label: 'Last updated date' },
        ],
    },
    {
        group: 'Traverse Bay · Privacy · 404', id: 'not-found', name: '404 page', view: '/this-page-does-not-exist',
        summary: 'Label (ERROR 404) · Heading · Text',
        fields: [
            { key: 'notfound.label', label: 'Label' },
            { key: 'notfound.heading', label: 'Heading' },
            { key: 'notfound.text', label: 'Text', type: 'textarea' },
        ],
    },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
