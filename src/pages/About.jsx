import PixelButton from "../components/PixelButton";
import Pill from "../components/Pill";
import ArrowButton from "../components/ArrowButton";
import CloseButton from "../components/CloseButton";
import Breadcrumb from "../components/Breadcrumb.jsx";
function About() {
  return (
    <>
      <h1>About</h1>
      <PixelButton label="Email" onClick={() => {alert("Email clicked!");}} full={false} />
      <Pill label="React" />
      <ArrowButton direction="left" onClick={() => {alert("Left arrow clicked!");}} />
      <ArrowButton direction="right" onClick={() => {alert("Right arrow clicked!");}} />
      <CloseButton onClick={() => {alert("Close button clicked!");}} />
      <Pill label="error" status="error" />
      <Pill label="sent" status="sent" />
      <Pill label="sending" status="sending" />
      
      <Breadcrumb items={[{ label: 'Winnipeg', to: '/' }, { label: 'Portage & Main', to: '/about' }, { label: 'About' }]} />
    </>)
}
export default About;