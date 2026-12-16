import PixelButton from "../components/PixelButton";
import TextField from "../components/TextField";
import TextArea from "../components/TextArea";
import Select from "../components/Select";
import ChoiceTiles from "../components/ChoiceTiles";
import Toggle from "../components/Toggle";

import { useState } from 'react';
function Contact(){const [method, setMethod] = useState([]);
const [status, setStatus] = useState('Open');
return (
    <>
        <h1>Contact</h1>
        <PixelButton label="Email" to="/skills" full={true} />
        <PixelButton icon="📧" label="Email" href="mailto:example@example.com" full={true} />
        <TextField label="Name" value="" onChange={() => {}} placeholder="Enter your name" full={true} />
        <TextArea label="Message" value="" onChange={() => {}} placeholder="Enter your message" full={true} rows={4} />
        <Select label="Subject" value="" onChange={() => {}} options={["General Inquiry", "Support", "Feedback"]} full={true} />
        <ChoiceTiles label="Preferred Contact Method" options={["Email", "Phone", "Text"]} value={method} onChange={setMethod} />
        <Toggle label="Status" options={['Open', 'Closed']} value={status} onChange={setStatus} />       
    </>);}
export default Contact;