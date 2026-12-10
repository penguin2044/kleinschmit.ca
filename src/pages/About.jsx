import PixelButton from "../components/PixelButton";
function About() {
  return (
    <>
      <h1>About</h1>
      <PixelButton label="Email" onClick={() => {alert("Email clicked!");}} full={false} />

    </>)
}
export default About;