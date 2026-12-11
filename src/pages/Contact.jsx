import PixelButton from "../components/PixelButton";
function Contact(){return (
    <>
        <h1>Contact</h1>
        <PixelButton label="Email" to="/skills" full={true} />
        <PixelButton icon="📧" label="Email" href="mailto:example@example.com" full={true} />
    </>);}
export default Contact;