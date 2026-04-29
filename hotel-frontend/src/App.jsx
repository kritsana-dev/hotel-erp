import { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';

function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  // ตอนเปิดเว็บมาครั้งแรก ให้เช็คว่าเคยล็อกอินทิ้งไว้ไหม
  useEffect(() => {
    const savedToken = localStorage.getItem('hotel_token');
    if (savedToken) {
      handleLogin(savedToken);
    }
  }, []);

  const handleLogin = (receivedToken) => {
    // 1. เซฟ Token ลงเครื่อง และเก็บลง State
    localStorage.setItem('hotel_token', receivedToken);
    setToken(receivedToken);

    // 2. ถอดรหัส Token เพื่อเอาข้อมูล User (ID, Email, Role) ออกมา
    try {
      const payloadBase64 = receivedToken.split('.')[1];
      const decodedJson = atob(payloadBase64);
      const userData = JSON.parse(decodedJson);
      setUser(userData); // เก็บข้อมูลลูกค้าไว้
    } catch (error) {
      console.error("ถอดรหัส Token พัง", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('hotel_token');
    setToken(null);
    setUser(null);
  };

  if (!token) {
    return <LoginPage onLoginSuccess={handleLogin} />;
  }

  return (
    <div>
      <div style={{ backgroundColor: '#000', padding: '15px 30px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '20px' }}>
        <span style={{ color: '#aaa', fontSize: '14px' }}>
          ยินดีต้อนรับ, {user?.email} {/* โชว์อีเมลคนล็อกอิน */}
        </span>
        <button
          onClick={handleLogout}
          style={{ backgroundColor: 'transparent', color: '#fff', border: '1px solid #fff', padding: '8px 15px', cursor: 'pointer', borderRadius: '4px' }}
        >
          LOGOUT
        </button>
      </div>

      {/* 🔥 ส่งข้อมูล user ไปให้ HomePage ใช้จองห้อง */}
      <HomePage currentUser={user} />
    </div>
  );
}

export default App;