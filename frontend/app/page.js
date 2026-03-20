'use client';

import { useState, useEffect } from 'react';
import {
  login,
  register
} from '../services/api';

export default function HomePage({ showMessage }) {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [isLogin, setIsLogin] = useState(true);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ 
    email: '', 
    password: '', 
    firstname: '', 
    lastname: '', 
    role: 'requester',
    phone: '',
    postalcode: '',
    address: ''
  });

  const handleShowMessage = (text, type) => {
    if (showMessage) {
      showMessage(text, type);
    } else {
      setMessage({ text, type });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await login(loginData);
      if (res.token) {
        setToken(res.token);
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        window.location.href = '/dashboard';
      } else {
        handleShowMessage(res.msg || 'เข้าสู่ระบบล้มเหลว', 'danger');
      }
    } catch (error) {
      handleShowMessage('เกิดข้อผิดพลาด', 'danger');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await register(registerData);
      if (res.msg === 'register success') {
        handleShowMessage('สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ', 'success');
        setIsLogin(true);
        setRegisterData({ 
          email: '', 
          password: '', 
          firstname: '', 
          lastname: '', 
          role: 'requester',
          phone: '',
          postalcode: '',
          address: ''
        });
      } else {
        handleShowMessage(res.msg || 'สมัครสมาชิกล้มเหลว', 'danger');
      }
    } catch (error) {
      handleShowMessage('เกิดข้อผิดพลาด', 'danger');
    }
  };

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      window.location.href = '/dashboard';
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <div className="text-center p-5">กำลังโหลด...</div>;
  }

  return (
    <div className="d-flex flex-column vh-100 bg-light">
      <nav className="navbar navbar-dark bg-dark px-3">
        <div className="container-fluid">
          <span className="navbar-brand mx-auto">
            <i className="fas fa-shopping-cart me-2"></i>
            E-Procurement System
          </span>
        </div>
      </nav>
      
      <div className="flex-grow-1 d-flex align-items-center justify-content-center">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              <div className="card shadow-lg border-0">
                <div className="card-body p-4">
                  <div className="text-center mb-4">
                    <i className="fas fa-shopping-cart fa-3x text-primary mb-3"></i>
                    <h3 className="card-title">E-Procurement System</h3>
                    <p className="text-muted">ระบบจัดการการจัดซื้อสินค้าออนไลน์</p>
                  </div>
                  
                  {(message.text || showMessage) && (
                    <div className={`alert alert-${message.type || 'info'} mb-3`}>
                      {message.text}
                    </div>
                  )}
                  
                  {isLogin ? (
                    <form onSubmit={handleLogin}>
                      <h5 className="mb-4 text-center">เข้าสู่ระบบ</h5>
                      
                      <div className="mb-3">
                        <label className="form-label">
                          <i className="fas fa-envelope me-1"></i>
                          อีเมล
                        </label>
                        <input
                          type="email"
                          className="form-control form-control-lg"
                          placeholder="กรอกอีเมลของคุณ"
                          value={loginData.email}
                          onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className="mb-4">
                        <label className="form-label">
                          <i className="fas fa-lock me-1"></i>
                          รหัสผ่าน
                        </label>
                        <input
                          type="password"
                          className="form-control form-control-lg"
                          placeholder="กรอกรหัสผ่านของคุณ"
                          value={loginData.password}
                          onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                          required
                        />
                      </div>
                      
                      <button type="submit" className="btn btn-primary btn-lg w-100 mb-3">
                        <i className="fas fa-sign-in-alt me-2"></i>
                        เข้าสู่ระบบ
                      </button>
                      
                      <div className="text-center">
                        <button type="button" className="btn btn-link text-decoration-none" onClick={() => setIsLogin(false)}>
                          ยังไม่มีบัญชี? <span className="text-primary">สมัครสมาชิก</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleRegister}>
                      <h5 className="mb-4 text-center">สมัครสมาชิก</h5>
                      
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">
                            <i className="fas fa-user me-1"></i>
                            ชื่อ
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="ชื่อจริง"
                            value={registerData.firstname}
                            onChange={(e) => setRegisterData({...registerData, firstname: e.target.value})}
                            required
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">
                            <i className="fas fa-user me-1"></i>
                            นามสกุล
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="นามสกุล"
                            value={registerData.lastname}
                            onChange={(e) => setRegisterData({...registerData, lastname: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label">
                          <i className="fas fa-envelope me-1"></i>
                          อีเมล
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          placeholder="อีเมลของคุณ"
                          value={registerData.email}
                          onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label">
                          <i className="fas fa-phone me-1"></i>
                          เบอร์โทรศัพท์
                        </label>
                        <input
                          type="tel"
                          className="form-control"
                          placeholder="เบอร์โทรศัพท์"
                          value={registerData.phone}
                          onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                        />
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label">
                          <i className="fas fa-lock me-1"></i>
                          รหัสผ่าน
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="รหัสผ่านอย่างน้อย 6 ตัวอักษร"
                          value={registerData.password}
                          onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                          required
                          minLength="6"
                        />
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label">
                          <i className="fas fa-map-marker-alt me-1"></i>
                          ที่อยู่
                        </label>
                        <textarea
                          className="form-control"
                          placeholder="ที่อยู่ของคุณ"
                          value={registerData.address}
                          onChange={(e) => setRegisterData({...registerData, address: e.target.value})}
                          rows="2"
                        />
                      </div>
                      
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">
                            <i className="fas fa-mail-bulk me-1"></i>
                            รหัสไปรษณีย์
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="รหัสไปรษณีย์"
                            value={registerData.postalcode}
                            onChange={(e) => setRegisterData({...registerData, postalcode: e.target.value})}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">
                            <i className="fas fa-user-tag me-1"></i>
                            บทบาท
                          </label>
                          <select 
                            className="form-select"
                            value={registerData.role}
                            onChange={(e) => setRegisterData({...registerData, role: e.target.value})}
                            required
                          >
                            <option value="requester">ผู้ขอซื้อ</option>
                            <option value="approver">ผู้อนุมัติ</option>
                            <option value="admin">ผู้ดูแลระบบ</option>
                          </select>
                        </div>
                      </div>
                      
                      <button type="submit" className="btn btn-success btn-lg w-100 mb-3">
                        <i className="fas fa-user-plus me-2"></i>
                        สมัครสมาชิก
                      </button>
                      
                      <div className="text-center">
                        <button type="button" className="btn btn-link text-decoration-none" onClick={() => setIsLogin(true)}>
                          มีบัญชีแล้ว? <span className="text-primary">เข้าสู่ระบบ</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
              
              <div className="text-center mt-4">
                <p className="text-muted">
                  <i className="fas fa-shield-alt me-1"></i>
                  ข้อมูลของคุณจะถูกเก็บเป็นความลับ
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
