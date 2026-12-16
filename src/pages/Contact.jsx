import PixelButton from "../components/PixelButton";
import TextField from "../components/TextField";
import TextArea from "../components/TextArea";
import Select from "../components/Select";
function Contact(){return (
    <>
        <h1>Contact</h1>
        <PixelButton label="Email" to="/skills" full={true} />
        <PixelButton icon="📧" label="Email" href="mailto:example@example.com" full={true} />
        <TextField label="Name" value="" onChange={() => {}} placeholder="Enter your name" full={true} />
        <TextArea label="Message" value="" onChange={() => {}} placeholder="Enter your message" full={true} rows={4} />
        <Select label="Subject" value="" onChange={() => {}} options={["General Inquiry", "Support", "Feedback"]} full={true} />
       
    </>);}
export default Contact;