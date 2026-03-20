'use client';

import { useState, useEffect } from 'react';

export default function OrdersPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [formData, setFormData] = useState({ 
    od_status: 'New',
    order_items: [],
    cost_center: {
      cost_id: '',
      cost_name: '',
      cost_company: ''
    }
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const loadOrders = async () => {
    setPageLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data.orders || data || []);
    } catch (error) {
      showMessage('โหลดคำสั่งซื้อล้มเหลว', 'danger');
    } finally {
      setPageLoading(false);
    }
  };

  const handleAddOrder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadOrders();
        showMessage('สร้างคำสั่งซื้อสำเร็จ', 'success');
        setShowModal(false);
        setFormData({ od_status: 'New', order_items: [], cost_center: { cost_id: '', cost_name: '', cost_company: '' } });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'สร้างคำสั่งซื้อล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('สร้างคำสั่งซื้อล้มเหลว', 'danger');
    }
  };

  const handleEditOrder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${editingOrder._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadOrders();
        showMessage('แก้ไขคำสั่งซื้อสำเร็จ', 'success');
        setShowEditModal(false);
        setEditingOrder(null);
        setFormData({ od_status: 'New', order_items: [], cost_center: { cost_id: '', cost_name: '', cost_company: '' } });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'แก้ไขคำสั่งซื้อล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('แก้ไขคำสั่งซื้อล้มเหลว', 'danger');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!confirm('ลบคำสั่งซื้อนี้?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await loadOrders();
        showMessage('ลบคำสั่งซื้อสำเร็จ', 'success');
      } else {
        const error = await res.json();
        showMessage(error.msg || 'ลบคำสั่งซื้อล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('ลบคำสั่งซื้อล้มเหลว', 'danger');
    }
  };

  const openEditModal = (order) => {
    setEditingOrder(order);
    setFormData({
      od_status: order.od_status || 'New',
      order_items: order.order_items || [],
      cost_center: order.cost_center || { cost_id: '', cost_name: '', cost_company: '' }
    });
    setShowEditModal(true);
  };

  const openDetailModal = (order) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'New': { class: 'bg-primary', text: 'ใหม่' },
      'Pending': { class: 'bg-warning', text: 'รอดำเนินการ' },
      'Approved': { class: 'bg-success', text: 'อนุมัติ' },
      'Rejected': { class: 'bg-danger', text: 'ปฏิเสธ' },
      'Processing': { class: 'bg-info', text: 'กำลังดำเนินการ' },
      'Completed': { class: 'bg-secondary', text: 'เสร็จสิ้น' }
    };
    
    const config = statusConfig[status] || statusConfig['New'];
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  const loadCostCenters = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cost-centers/cost-centers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setCostCenters(data.cost_centers || data || []);
    } catch (error) {
      showMessage('โหลดศูนย์ต้นทุนล้มเหลว', 'danger');
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/';
      return;
    }

    const loadData = async () => {
      await Promise.all([loadOrders(), loadCostCenters()]);
      setLoading(false);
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">
            <i className="fas fa-shopping-bag me-2"></i>
            จัดการคำสั่งซื้อ
          </h2>
          <p className="text-muted mb-0">จัดการคำสั่งซื้อในระบบ E-Procurement</p>
        </div>
        {(user?.user_role === 'admin' || user?.user_role === 'requester') && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus me-2"></i>
            สร้างคำสั่งซื้อ
          </button>
        )}
      </div>
      
      {pageLoading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">กำลังโหลด...</span>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>
                      <i className="fas fa-hashtag me-1"></i>
                      รหัสคำสั่งซื้อ
                    </th>
                    <th>
                      <i className="fas fa-info-circle me-1"></i>
                      สถานะ
                    </th>
                    <th>
                      <i className="fas fa-boxes me-1"></i>
                      จำนวนสินค้า
                    </th>
                    <th>
                      <i className="fas fa-dollar-sign me-1"></i>
                      มูลค่ารวม
                    </th>
                    <th>
                      <i className="fas fa-building me-1"></i>
                      ศูนย์ต้นทุน
                    </th>
                    <th>
                      <i className="fas fa-calendar me-1"></i>
                      วันที่สร้าง
                    </th>
                    <th style={{ width: '120px' }}>
                      <i className="fas fa-cogs me-1"></i>
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4">
                        <i className="fas fa-inbox fa-2x text-muted mb-3"></i>
                        <p className="text-muted">ไม่มีข้อมูลคำสั่งซื้อ</p>
                      </td>
                    </tr>
                  ) : (
                    orders.map(order => (
                      <tr key={order._id}>
                        <td>
                          <div>
                            <h6 className="mb-0">#{order.od_id || order._id.slice(-6)}</h6>
                            <small className="text-muted">ID: {order._id.slice(-6)}</small>
                          </div>
                        </td>
                        <td>
                          {getStatusBadge(order.od_status)}
                        </td>
                        <td>
                          <span className="badge bg-info">
                            {order.order_items?.length || 0} รายการ
                          </span>
                        </td>
                        <td>
                          <h5 className="text-success mb-0">
                            ฿{(order.total_amount || 0).toLocaleString()}
                          </h5>
                        </td>
                        <td>
                          <span className="badge bg-secondary">
                            {order.cost_center?.cost_name || '-'}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(order.createdAt).toLocaleDateString('th-TH')}
                          </small>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button 
                              className="btn btn-sm btn-outline-info" 
                              onClick={() => openDetailModal(order)}
                              title="ดูรายละเอียด"
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                            {(user?.user_role === 'admin' || user?.user_role === 'approver') && (
                              <button 
                                className="btn btn-sm btn-outline-primary" 
                                onClick={() => openEditModal(order)}
                                title="แก้ไข"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                            )}
                            {user?.user_role === 'admin' && (
                              <button 
                                className="btn btn-sm btn-outline-danger" 
                                onClick={() => handleDeleteOrder(order._id)}
                                title="ลบ"
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      
      {/* Add Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-plus me-2"></i>
                  สร้างคำสั่งซื้อใหม่
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleAddOrder}>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-building me-1"></i>
                      ศูนย์ต้นทุน
                    </label>
                    <select 
                      className="form-select"
                      value={formData.cost_center?.cost_id || ''}
                      onChange={(e) => setFormData({...formData, cost_center: { ...formData.cost_center, cost_id: e.target.value }})}
                      required
                    >
                      <option value="">เลือกศูนย์ต้นทุน</option>
                      {costCenters.map(center => (
                        <option key={center._id} value={center.cost_id}>
                          {center.cost_name} ({center.cost_id})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-info-circle me-1"></i>
                      สถานะ
                    </label>
                    <select 
                      className="form-select"
                      value={formData.od_status}
                      onChange={(e) => setFormData({...formData, od_status: e.target.value})}
                    >
                      <option value="New">ใหม่</option>
                      <option value="Pending">รอดำเนินการ</option>
                    </select>
                  </div>
                  
                  <div className="text-end">
                    <button type="button" className="btn btn-secondary me-2" onClick={() => setShowModal(false)}>
                      <i className="fas fa-times me-1"></i>
                      ยกเลิก
                    </button>
                    <button type="submit" className="btn btn-primary">
                      <i className="fas fa-save me-1"></i>
                      บันทึก
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-edit me-2"></i>
                  แก้ไขคำสั่งซื้อ
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEditOrder}>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-info-circle me-1"></i>
                      สถานะ
                    </label>
                    <select 
                      className="form-select"
                      value={formData.od_status}
                      onChange={(e) => setFormData({...formData, od_status: e.target.value})}
                    >
                      <option value="New">ใหม่</option>
                      <option value="Pending">รอดำเนินการ</option>
                      <option value="Approved">อนุมัติ</option>
                      <option value="Rejected">ปฏิเสธ</option>
                      <option value="Processing">กำลังดำเนินการ</option>
                      <option value="Completed">เสร็จสิ้น</option>
                    </select>
                  </div>
                  
                  <div className="text-end">
                    <button type="button" className="btn btn-secondary me-2" onClick={() => setShowEditModal(false)}>
                      <i className="fas fa-times me-1"></i>
                      ยกเลิก
                    </button>
                    <button type="submit" className="btn btn-primary">
                      <i className="fas fa-save me-1"></i>
                      บันทึกการเปลี่ยนแปลง
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Detail Modal */}
      {showDetailModal && selectedOrder && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-eye me-2"></i>
                  รายละเอียดคำสั่งซื้อ #{selectedOrder.od_id || selectedOrder._id.slice(-6)}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDetailModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>รหัสคำสั่งซื้อ:</strong> #{selectedOrder.od_id || selectedOrder._id.slice(-6)}
                  </div>
                  <div className="col-md-6">
                    <strong>สถานะ:</strong> {getStatusBadge(selectedOrder.od_status)}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>ศูนย์ต้นทุน:</strong> {selectedOrder.cost_center?.cost_name || '-'}
                  </div>
                  <div className="col-md-6">
                    <strong>วันที่สร้าง:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString('th-TH')}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-12">
                    <strong>มูลค่ารวม:</strong> <span className="text-success">฿{(selectedOrder.total_amount || 0).toLocaleString()}</span>
                  </div>
                </div>
                
                <h6 className="mt-4 mb-3">
                  <i className="fas fa-boxes me-2"></i>
                  รายการสินค้า
                </h6>
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>สินค้า</th>
                        <th>จำนวน</th>
                        <th>ราคา</th>
                        <th>รวม</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.order_items?.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center">ไม่มีรายการสินค้า</td>
                        </tr>
                      ) : (
                        selectedOrder.order_items.map((item, index) => (
                          <tr key={index}>
                            <td>{item.pd_id?.pd_name || 'N/A'}</td>
                            <td>{item.quantity || 0}</td>
                            <td>฿{(item.price || 0).toLocaleString()}</td>
                            <td>฿{((item.quantity || 0) * (item.price || 0)).toLocaleString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDetailModal(false)}>
                  <i className="fas fa-times me-1"></i>
                  ปิด
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
