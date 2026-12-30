import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Panel from '../../components/Panel.jsx';
import TextField from '../../components/TextField.jsx';
import CodeInput from '../../components/CodeInput.jsx';
import PixelButton from '../../components/PixelButton.jsx';
import { post } from '../api.js';
import { useAdmin } from '../AdminContext.jsx';
import './AdminLogin.css';

// Two steps on the same card: 1) email + password, 2) the 6-digit code.
function AdminLogin() {
    const { me, refresh } = useAdmin();
    const navigate = useNavigate();
    const [step, setStep] = useState('password'); // password | code
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (me.loggedIn) return <Navigate to="/admin" replace />;

    async function finish() {
        await refresh();
        navigate('/admin');
    }

    async function submitPassword(e) {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            const { needsCode } = await post('/login', { email, password });
            setPassword('');
            if (needsCode) setStep('code');
            else await finish();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function submitCode(e) {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await post('/2fa', { code });
            await finish();
        } catch (err) {
            setError(err.message);
            setCode('');
            if (err.message.includes('Log in again')) setStep('password');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="admin-login-bg">
            <Panel className="admin-login">
                <span className="admin-login-kicker">kleinschmit.ca admin</span>
                {step === 'password' ? (
                    <form onSubmit={submitPassword}>
                        <h1>Log in</h1>
                        <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jesse@kleinschmit.ca" />
                        <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        {error && <p className="admin-login-error">{error}</p>}
                        <button type="submit" className="pixel-button pixel-brackets full" disabled={busy}>
                            {busy ? 'Checking…' : 'Log in'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={submitCode}>
                        <h1>Enter your code</h1>
                        <p className="admin-login-help">Open your authenticator app and type the 6-digit code for kleinschmit.ca.</p>
                        <CodeInput label="Code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
                        {error && <p className="admin-login-error">{error}</p>}
                        <button type="submit" className="pixel-button pixel-brackets full" disabled={busy || code.length !== 6}>
                            {busy ? 'Checking…' : 'Verify'}
                        </button>
                        <PixelButton label="Back" onClick={() => { setStep('password'); setError(''); }} />
                    </form>
                )}
            </Panel>
        </div>
    );
}
export default AdminLogin;
