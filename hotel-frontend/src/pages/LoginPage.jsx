import { useState } from 'react';
import { loginUser } from '../services/api';

function LoginPage({ onLoginSuccess }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await loginUser(email, password);
            // พอล็อกอินผ่าน เราจะส่ง Token และ ID กลับไปให้หน้า App.jsx เก็บไว้
            onLoginSuccess(data.token, data.userId);
        } catch (error) {
            alert('อีเมลหรือรหัสผ่านไม่ถูกต้องครับ');
        }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0', fontFamily: 'sans-serif' }}>
            <div style={{ backgroundColor: '#000', color: '#fff', padding: '40px', borderRadius: '8px', width: '350px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '30px', letterSpacing: '2px' }}>HOTEL ERP</h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#aaa' }}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{ width: '100%', padding: '12px', boxSizing: 'border-box', backgroundColor: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }}
                            required
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#aaa' }}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ width: '100%', padding: '12px', boxSizing: 'border-box', backgroundColor: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        style={{ marginTop: '10px', padding: '15px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}
                    >
                        Sign In
                    </button>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;