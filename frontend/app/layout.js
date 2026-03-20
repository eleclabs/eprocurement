'use client';

import "./globals.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { useState, useEffect } from 'react';
import { getMe } from '../services/api';
import React from 'react';

export default function RootLayout({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [preloadedData, setPreloadedData] = useState({
    categories: null,
    products: null,
    orders: null,
    costCenters: null,
    users: null,
    dashboard: null
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleLogout = () => {
    setTimeout(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setPreloadedData({});
      window.location.href = '/';
    }, 1000);
  };


  const preloadAllData = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const [
        categoriesRes,
        productsRes, 
        ordersRes,
        costCentersRes,
        usersRes
      ] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/categories`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cost-centers/cost-centers`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json())
      ]);

      setPreloadedData({
        categories: categoriesRes.categories || categoriesRes || [],
        products: productsRes.products || productsRes || [],
        orders: ordersRes.orders || ordersRes || [],
        costCenters: costCentersRes.cost_centers || costCentersRes || [],
        users: usersRes.users || usersRes || [],
        dashboard: {
          categoriesCount: (categoriesRes.categories || categoriesRes || []).length,
          productsCount: (productsRes.products || productsRes || []).length,
          ordersCount: (ordersRes.orders || ordersRes || []).length,
          costCentersCount: (costCentersRes.cost_centers || costCentersRes || []).length,
          usersCount: (usersRes.users || usersRes || []).length
        }
      });
    } catch (error) {
      console.error('Failed to preload data:', error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const loadUser = async () => {
        try {
          const userData = await getMe(token);
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          await preloadAllData();
        } catch (error) {
          console.error('Failed to load user:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        } finally {
          setLoading(false);
        }
      };
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/') {
      setActiveTab('login');
    } else if (path === '/dashboard' || path.startsWith('/dashboard')) {
      setActiveTab('dashboard');
    } else if (path === '/categories' || path.startsWith('/categories')) {
      setActiveTab('categories');
    } else if (path === '/products' || path.startsWith('/products')) {
      setActiveTab('products');
    } else if (path === '/orders' || path.startsWith('/orders')) {
      setActiveTab('orders');
    } else if (path === '/cost-centers' || path.startsWith('/cost-centers')) {
      setActiveTab('cost-centers');
    } else if (path === '/users' || path.startsWith('/users')) {
      setActiveTab('users');
    }
  }, []);

  const isAuthPage = typeof window !== 'undefined' && (window.location.pathname === '/' || window.location.pathname === '/login');
  
  return (
    <html lang="th" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <div className="d-flex flex-column vh-100">
          {isAuthPage ? (
            children
          ) : (
        <>
          {message.text && (
            <div className={`alert alert-${message.type} position-fixed top-0 end-0 m-3`} style={{ zIndex: 9999 }}>
              {message.text}
            </div>
          )}
          
          {/* Top Bar */}
          <div className="top-bar">
              <div className="container">
                <div className="row align-items-center">
                  <div className="col-md-6">
                    <div className="d-flex align-items-center">
                      <span className="text-muted me-2">E-Procurement System</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="d-flex align-items-center justify-content-end">
                      <div className="dropdown">
                        <button 
                          className="btn btn-link text-decoration-none dropdown-toggle d-flex align-items-center" 
                          type="button" 
                          onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                          style={{color: 'var(--primary-blue)'}}
                        >
                          <i className="bi bi-person-circle me-2"></i>
                          <span className="d-none d-md-inline">{user?.user_first_name} {user?.user_last_name}</span>
                        </button>
                        <div className={`dropdown-menu dropdown-menu-end ${userDropdownOpen ? 'show' : ''}`}>
                          <div className="dropdown-header">
                            <strong>{user?.user_first_name} {user?.user_last_name}</strong>
                            <br/>
                            <small className="text-muted">{user?.user_email}</small>
                          </div>
                          <hr className="dropdown-divider" />
                          <button className="dropdown-item text-danger" onClick={handleLogout}>
                            <i className="bi bi-box-arrow-right me-2"></i>ออกจากระบบ
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Header */}
            <header className="main-header">
              <div className="container py-3">
                <div className="row align-items-center">
                  <div className="col-md-3 col-6">
                    <div className="d-flex align-items-center">
                      <button 
                        className="btn btn-link d-md-none me-3" 
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{color: 'var(--primary-orange)'}}
                      >
                        <i className="bi bi-list fs-4"></i>
                      </button>
                      <a href="/dashboard" className="logo">E-Procurement</a>
                    </div>
                  </div>
                  <div className="col-md-6 col-12 order-md-2 order-3 mt-3 mt-md-0">
                    <div className="search-box">
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="ค้นหาสินค้า, หมวดหมู่, หรือคำสั่งซื้อ..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <button type="button">
                        <i className="bi bi-search"></i>
                      </button>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 order-md-3 order-2 text-end">
                    <div className="d-flex align-items-center justify-content-end">
                      <span className="d-none d-lg-flex align-items-center me-3">
                        <i className="bi bi-telephone text-primary me-2"></i>
                        <small>02-123-4567</small>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Navigation Menu */}
              <nav className="nav-menu">
                <div className="container">
                  <ul className="nav">
                    <li className="nav-item">
                      <a className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`} href="/dashboard">
                        <i className="bi bi-speedometer2"></i> ภาพรวม
                      </a>
                    </li>
                    <li className="nav-item">
                      <a className={`nav-link ${activeTab === 'categories' ? 'active' : ''}`} href="/categories">
                        <i className="bi bi-tags"></i> หมวดหมู่
                      </a>
                    </li>
                    <li className="nav-item">
                      <a className={`nav-link ${activeTab === 'products' ? 'active' : ''}`} href="/products">
                        <i className="bi bi-box"></i> สินค้า
                      </a>
                    </li>
                    <li className="nav-item">
                      <a className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`} href="/orders">
                        <i className="bi bi-cart-check"></i> คำสั่งซื้อ
                      </a>
                    </li>
                    <li className="nav-item">
                      <a className={`nav-link ${activeTab === 'cost-centers' ? 'active' : ''}`} href="/cost-centers">
                        <i className="bi bi-building"></i> ศูนย์ต้นทุน
                      </a>
                    </li>
                    {user?.user_role === 'admin' && (
                      <li className="nav-item">
                        <a className={`nav-link ${activeTab === 'users' ? 'active' : ''}`} href="/users">
                          <i className="bi bi-people"></i> ผู้ใช้งาน
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              </nav>
            </header>
            
            <div className="d-flex flex-grow-1">
              <div className={`sidebar bg-light border-end ${sidebarOpen ? 'show' : ''}`} style={{ width: '280px' }}>
                <div className="p-3">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h6 className="text-white mb-0">เมนูหลัก</h6>
                    <button 
                      className="btn btn-link text-white d-md-none" 
                      onClick={() => setSidebarOpen(false)}
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                  <div className="list-group list-group-flush">
                    <a href="/dashboard" className={`list-group-item list-group-item-action ${activeTab === 'dashboard' ? 'active' : ''}`}>
                      <i className="bi bi-speedometer2 me-2"></i>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>แดชบอร์ด</span>
                        <span className="badge bg-primary rounded-pill">ภาพรวม</span>
                      </div>
                    </a>
                    <a href="/categories" className={`list-group-item list-group-item-action ${activeTab === 'categories' ? 'active' : ''}`}>
                      <i className="bi bi-tags me-2"></i>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>หมวดหมู่</span>
                        {preloadedData.categories && (
                          <span className="badge bg-info rounded-pill">{preloadedData.categories.length}</span>
                        )}
                      </div>
                    </a>
                    <a href="/products" className={`list-group-item list-group-item-action ${activeTab === 'products' ? 'active' : ''}`}>
                      <i className="bi bi-box me-2"></i>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>สินค้า</span>
                        {preloadedData.products && (
                          <span className="badge bg-success rounded-pill">{preloadedData.products.length}</span>
                        )}
                      </div>
                    </a>
                    <a href="/orders" className={`list-group-item list-group-item-action ${activeTab === 'orders' ? 'active' : ''}`}>
                      <i className="bi bi-cart-check me-2"></i>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>คำสั่งซื้อ</span>
                        {preloadedData.orders && (
                          <span className="badge bg-warning rounded-pill">{preloadedData.orders.length}</span>
                        )}
                      </div>
                    </a>
                    <a href="/cost-centers" className={`list-group-item list-group-item-action ${activeTab === 'cost-centers' ? 'active' : ''}`}>
                      <i className="bi bi-building me-2"></i>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>ศูนย์ต้นทุน</span>
                        {preloadedData.costCenters && (
                          <span className="badge bg-secondary rounded-pill">{preloadedData.costCenters.length}</span>
                        )}
                      </div>
                    </a>
                    {user?.user_role === 'admin' && (
                      <a href="/users" className={`list-group-item list-group-item-action ${activeTab === 'users' ? 'active' : ''}`}>
                        <i className="bi bi-people me-2"></i>
                        <div className="d-flex justify-content-between align-items-center">
                          <span>ผู้ใช้งาน</span>
                          {preloadedData.users && (
                            <span className="badge bg-danger rounded-pill">{preloadedData.users.length}</span>
                          )}
                        </div>
                      </a>
                    )}
                  </div>
                </div>
                
                <div className="p-3 border-top">
                  <h6 className="text-white mb-3">สถิติด่วน</h6>
                  <div className="row g-2">
                    <div className="col-6">
                      <div className="card bg-gradient-primary text-white hover-lift">
                        <div className="card-body p-2 text-center">
                          <h6 className="card-title mb-0">{preloadedData.dashboard?.categoriesCount || 0}</h6>
                          <small>หมวดหมู่</small>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card bg-gradient-success text-white hover-lift">
                        <div className="card-body p-2 text-center">
                          <h6 className="card-title mb-0">{preloadedData.dashboard?.productsCount || 0}</h6>
                          <small>สินค้า</small>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card bg-gradient-warning text-white hover-lift">
                        <div className="card-body p-2 text-center">
                          <h6 className="card-title mb-0">{preloadedData.dashboard?.ordersCount || 0}</h6>
                          <small>คำสั่งซื้อ</small>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card bg-gradient-info text-white hover-lift">
                        <div className="card-body p-2 text-center">
                          <h6 className="card-title mb-0">{preloadedData.dashboard?.costCentersCount || 0}</h6>
                          <small>ศูนย์ต้นทุน</small>
                        </div>
                      </div>
                    </div>
                    {user?.user_role === 'admin' && (
                      <div className="col-12 mt-2">
                        <div className="card bg-gradient-danger text-white hover-lift">
                          <div className="card-body p-2 text-center">
                            <h6 className="card-title mb-0">{preloadedData.dashboard?.usersCount || 0}</h6>
                            <small>ผู้ใช้งาน</small>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex-grow-1 overflow-auto">
                <div className="p-4">
                  {children}
                </div>
              </div>
            </div>
            
            {/* Thaiwatsadu Footer */}
            <footer style={{
              background: 'linear-gradient(135deg, var(--primary-blue), var(--secondary-dark))',
              color: 'white',
              padding: '3rem 0 1rem',
              marginTop: 'auto'
            }}>
              <div className="container">
                <div className="row">
                  <div className="col-md-3 mb-4">
                    <h5 style={{color: 'var(--primary-orange)', marginBottom: '20px'}}>หมวดหมู่สินค้า</h5>
                    <ul className="list-unstyled">
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">วัสดุก่อสร้าง</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">เครื่องมือช่าง</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">ของตกแต่งบ้าน</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">อุปกรณ์ไฟฟ้า</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">สวนและภายนอก</a></li>
                    </ul>
                  </div>
                  <div className="col-md-3 mb-4">
                    <h5 style={{color: 'var(--primary-orange)', marginBottom: '20px'}}>บริการของเรา</h5>
                    <ul className="list-unstyled">
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">จัดส่งสินค้า</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">บริการติดตั้ง</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">คำปรึกษา</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">รับประกันสินค้า</a></li>
                      <li className="mb-2"><a href="#" className="text-white text-decoration-none hover-lift d-inline-block">การคืนสินค้า</a></li>
                    </ul>
                  </div>
                  <div className="col-md-3 mb-4">
                    <h5 style={{color: 'var(--primary-orange)', marginBottom: '20px'}}>ข้อมูลติดต่อ</h5>
                    <ul className="list-unstyled">
                      <li className="mb-2">
                        <i className="bi bi-geo-alt me-2"></i>
                        123 ถนนสุขุมวิท กรุงเทพฯ
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-telephone me-2"></i>
                        02-123-4567
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-envelope me-2"></i>
                        info@thaiwatsadu.com
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-clock me-2"></i>
                        จันทร์-เสาร์ 8:00-18:00
                      </li>
                    </ul>
                  </div>
                  <div className="col-md-3 mb-4">
                    <h5 style={{color: 'var(--primary-orange)', marginBottom: '20px'}}>ติดตามเรา</h5>
                    <div className="d-flex gap-3 mb-4">
                      <a href="#" className="text-white fs-4 hover-scale">
                        <i className="bi bi-facebook"></i>
                      </a>
                      <a href="#" className="text-white fs-4 hover-scale">
                        <i className="bi bi-instagram"></i>
                      </a>
                      <a href="#" className="text-white fs-4 hover-scale">
                        <i className="bi bi-youtube"></i>
                      </a>
                      <a href="#" className="text-white fs-4 hover-scale">
                        <i className="bi bi-line"></i>
                      </a>
                    </div>
                  </div>
                </div>
                <div className="border-top border-secondary pt-3 mt-4 text-center">
                  <p className="mb-0">
                    &copy; 2024 E-Procurement. สงวนลิขสิทธิ์ | 
                    <a href="#" className="text-white text-decoration-none mx-2">นโยบายความเป็นส่วนตัว</a> | 
                    <a href="#" className="text-white text-decoration-none mx-2">เงื่อนไขการใช้บริการ</a>
                  </p>
                </div>
              </div>
            </footer>
            
        </>
          )}
        </div>
      </body>
    </html>
  );
}