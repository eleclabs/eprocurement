'use client';

import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [users, setUsers] = useState([]);

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/';
      return;
    }

    const loadData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [cats, prods, ords, centers, usrs] = await Promise.all([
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
        
        setCategories(cats.categories || cats || []);
        setProducts(prods.products || prods || []);
        setOrders(ords.orders || ords || []);
        setCostCenters(centers.cost_centers || centers || []);
        setUsers(usrs.users || usrs || []);
      } catch (error) {
        showMessage('โหลดข้อมูลล้มเหลว', 'danger');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">กำลังโหลด...</span>
          </div>
          <p className="mt-3">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div>
      {/* Hero Section */}
      <div className="hero-section mb-5" style={{
        background: 'linear-gradient(135deg, var(--primary-blue), var(--primary-orange))',
        borderRadius: 'var(--radius-xl)',
        padding: '3rem 2rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="row align-items-center">
          <div className="col-md-8">
            <div className="hero-content">
              <h1 className="display-5 fw-bold mb-3">
                ยินดีต้อนรับสู่ระบบ E-Procurement
              </h1>
              <p className="lead mb-4">
                ระบบจัดซื้อจัดจ้างออนไลน์ที่ทันสมัย สะดวก และรวดเร็ว
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <button className="btn btn-light btn-lg hover-scale">
                  <i className="bi bi-plus-circle me-2"></i>สร้างคำสั่งซื้อใหม่
                </button>
                <button className="btn btn-outline-light btn-lg hover-scale">
                  <i className="bi bi-book me-2"></i>คู่มือการใช้งาน
                </button>
              </div>
            </div>
          </div>
          <div className="col-md-4 text-center">
            <div className="hero-image">
              <div style={{
                width: '200px',
                height: '200px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                backdropFilter: 'blur(10px)'
              }}>
                <i className="bi bi-cart-check" style={{fontSize: '4rem'}}></i>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '150px',
          height: '150px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%'
        }}></div>
      </div>

      {/* Quick Stats */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card dashboard-card text-center hover-lift">
            <div className="card-body">
              <div className="card-icon bg-primary mx-auto mb-3">
                <i className="bi bi-graph-up"></i>
              </div>
              <h3 className="text-primary mb-2">฿{orders.reduce((sum, order) => {
                return sum + order.order_items.reduce((orderSum, item) => {
                  return orderSum + (item.od_qty * (item.pd_id?.pd_price || 0));
                }, 0);
              }, 0).toLocaleString()}</h3>
              <p className="text-muted mb-0">มูลค่าคำสั่งซื้อทั้งหมด</p>
              <small className="text-success">
                <i className="bi bi-arrow-up"></i> 12% เพิ่มจากเดือนที่แล้ว
              </small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card dashboard-card text-center hover-lift">
            <div className="card-body">
              <div className="card-icon bg-success mx-auto mb-3">
                <i className="bi bi-check-circle"></i>
              </div>
              <h3 className="text-success mb-2">{orders.filter(o => o.od_status === 'Approved').length}</h3>
              <p className="text-muted mb-0">คำสั่งซื้อที่อนุมัติ</p>
              <small className="text-muted">
                {Math.round((orders.filter(o => o.od_status === 'Approved').length / orders.length) * 100) || 0}% ของทั้งหมด
              </small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card dashboard-card text-center hover-lift">
            <div className="card-body">
              <div className="card-icon bg-warning mx-auto mb-3">
                <i className="bi bi-clock-history"></i>
              </div>
              <h3 className="text-warning mb-2">{orders.filter(o => o.od_status === 'New').length}</h3>
              <p className="text-muted mb-0">รออนุมัติ</p>
              <small className="text-warning">
                <i className="bi bi-exclamation-triangle"></i> ต้องการดำเนินการ
              </small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card dashboard-card text-center hover-lift">
            <div className="card-body">
              <div className="card-icon bg-info mx-auto mb-3">
                <i className="bi bi-people"></i>
              </div>
              <h3 className="text-info mb-2">{users.length}</h3>
              <p className="text-muted mb-0">ผู้ใช้งานทั้งหมด</p>
              <small className="text-muted">
                {users.filter(u => u.user_role === 'admin').length} ผู้ดูแลระบบ
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="section-header">
        <h2><i className="bi bi-speedometer2"></i> ภาพรวมระบบ</h2>
        <p className="text-muted mb-0 mt-2">สถิติและข้อมูลล่าสุดของระบบ E-Procurement</p>
      </div>
      
      <div className="row g-4 mb-4">
        <div className="col-xl-3 col-md-6">
          <div className="card dashboard-card h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title mb-1">หมวดหมู่</h6>
                  <h2 className="mb-0 text-primary">{categories.length}</h2>
                  <small className="text-muted">รายการทั้งหมด</small>
                </div>
                <div className="text-end">
                  <div className="card-icon bg-primary">
                    <i className="bi bi-tags"></i>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  <i className="bi bi-clock me-1"></i>
                  อัปเดตล่าสุด: {new Date().toLocaleTimeString('th-TH')}
                </small>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-xl-3 col-md-6">
          <div className="card dashboard-card h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title mb-1">สินค้า</h6>
                  <h2 className="mb-0 text-success">{products.length}</h2>
                  <small className="text-muted">รายการทั้งหมด</small>
                </div>
                <div className="text-end">
                  <div className="card-icon bg-success">
                    <i className="bi bi-box"></i>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  <i className="bi bi-clock me-1"></i>
                  อัปเดตล่าสุด: {new Date().toLocaleTimeString('th-TH')}
                </small>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-xl-3 col-md-6">
          <div className="card dashboard-card h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title mb-1">คำสั่งซื้อ</h6>
                  <h2 className="mb-0 text-warning">{orders.length}</h2>
                  <small className="text-muted">รายการทั้งหมด</small>
                </div>
                <div className="text-end">
                  <div className="card-icon bg-warning">
                    <i className="bi bi-cart-check"></i>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  <i className="bi bi-clock me-1"></i>
                  อัปเดตล่าสุด: {new Date().toLocaleTimeString('th-TH')}
                </small>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-xl-3 col-md-6">
          <div className="card dashboard-card h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title mb-1">ศูนย์ต้นทุน</h6>
                  <h2 className="mb-0 text-info">{costCenters.length}</h2>
                  <small className="text-muted">รายการทั้งหมด</small>
                </div>
                <div className="text-end">
                  <div className="card-icon bg-info">
                    <i className="bi bi-building"></i>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  <i className="bi bi-clock me-1"></i>
                  อัปเดตล่าสุด: {new Date().toLocaleTimeString('th-TH')}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">
                <i className="fas fa-chart-line me-2"></i>
                ภาพรวมกิจกรรมล่าสุด
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="d-flex align-items-center p-3 bg-light rounded">
                    <div className="me-3">
                      <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                        <i className="fas fa-plus"></i>
                      </div>
                    </div>
                    <div>
                      <h6 className="mb-0">เพิ่มหมวดหมู่</h6>
                      <small className="text-muted">3 รายการในสัปดาห์นี้</small>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-center p-3 bg-light rounded">
                    <div className="me-3">
                      <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                        <i className="fas fa-box"></i>
                      </div>
                    </div>
                    <div>
                      <h6 className="mb-0">เพิ่มสินค้า</h6>
                      <small className="text-muted">12 รายการในสัปดาห์นี้</small>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-center p-3 bg-light rounded">
                    <div className="me-3">
                      <div className="bg-warning text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                        <i className="fas fa-shopping-bag"></i>
                      </div>
                    </div>
                    <div>
                      <h6 className="mb-0">คำสั่งซื้อใหม่</h6>
                      <small className="text-muted">8 รายการในสัปดาห์นี้</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-xl-4">
          <div className="card">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">
                <i className="fas fa-users me-2"></i>
                ผู้ใช้งาน
              </h5>
            </div>
            <div className="card-body">
              <div className="text-center mb-3">
                <h3 className="text-primary mb-0">{users.length}</h3>
                <small className="text-muted">ผู้ใช้งานทั้งหมด</small>
              </div>
              
              <div className="row g-2">
                <div className="col-4">
                  <div className="text-center p-2 bg-light rounded">
                    <h6 className="text-danger mb-0">
                      {users.filter(u => u.user_role === 'admin').length}
                    </h6>
                    <small>ผู้ดูแล</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="text-center p-2 bg-light rounded">
                    <h6 className="text-warning mb-0">
                      {users.filter(u => u.user_role === 'approver').length}
                    </h6>
                    <small>ผู้อนุมัติ</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="text-center p-2 bg-light rounded">
                    <h6 className="text-secondary mb-0">
                      {users.filter(u => u.user_role === 'requester').length}
                    </h6>
                    <small>ผู้ขอซื้อ</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
