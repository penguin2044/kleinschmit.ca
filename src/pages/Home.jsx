import CodeInput from "../components/CodeInput";
import { useState } from 'react';
import TagsRow from "../components/TagsRow";
function Home() {
  const [code, setCode] = useState('');

  return (
    <>
      <h1>Home</h1>
      <CodeInput label="Verification Code" value={code} onChange={(e) => setCode(e.target.value)} />
      <TagsRow tags={["React", "JavaScript", "CSS", "HTML"]} />
    </>
  );
}
export default Home