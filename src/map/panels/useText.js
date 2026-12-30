import { useContent } from '../../context/ContentContext.jsx';
import { useEdit } from '../../edit/EditContext.jsx';

// Site text with a fallback: the wording from your Figma design is used
// until you fill that field in Admin > Site content.
export default function useText() {
    const { content: live, lists } = useContent();
    const { drafts = {} } = useEdit();
    const content = { ...live, ...drafts }; // in edit mode, show your unpublished changes
    const t = (key, fallback = '') => (content[key] ? content[key] : fallback);
    const phone = content['contact.phone'] || '';
    return {
        t,
        content,
        list: (key) => lists[key] || [],
        phone,
        tel: `tel:${phone.replace(/\D/g, '')}`,
        open: content['availability.open'] === 'true',
        status: content['availability.open'] === 'true' ? content['availability.open_text'] : content['availability.closed_text'],
    };
}
