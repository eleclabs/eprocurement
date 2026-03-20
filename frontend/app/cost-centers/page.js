'use client';

import { useState, useEffect } from 'react';

export default function CostCentersPage() {
  const [loading, setLoading] = useState(true);
  const [costCenters, setCostCenters] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCenter, setEditingCenter] = useState(null);
  const [formData, setFormData] = useState({ 
    cost_id: '', 
    cost_name: '', 
    cost_company: '',
    cost_status: 'active'
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const loadCostCenters = async () => {
    setPageLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cost-centers/cost-centers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setCostCenters(data.cost_centers || data || []);
    } catch (error) {
      showMessage('โหลดศูนย์ต้นทุนล้มเหลว', 'danger');
    } finally {
      setPageLoading(false);
    }
  };

  const handleAddCostCenter = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cost-centers/cost-centers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadCostCenters();
        showMessage('เพิ่มศูนย์ต้นทุนสำเร็จ', 'success');
        setShowModal(false);
        setFormData({ cost_id: '', cost_name: '', cost_company: '', cost_status: 'active' });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'เพิ่มศูนย์ต้นทุนล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('เพิ่มศูนย์ต้นทุนล้มเหลว', 'danger');
    }
  };

  const handleEditCostCenter = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cost-centers/cost-centers/${editingCenter._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadCostCenters();
        showMessage('แก้ไขศูนย์ต้นทุนสำเร็จ', 'success');
        setShowEditModal(false);
        setEditingCenter(null);
        setFormData({ cost_id: '', cost_name: '', cost_company: '', cost_status: 'active' });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'แก้ไขศูนย์ต้นทุนล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('แก้ไขศูนย์ต้นทุนล้มเหลว', 'danger');
    }
  };

  const handleDeleteCostCenter = async (id) => {
    if (!confirm('ลบศูนย์ต้นทุนนี้?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cost-centers/cost-centers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await loadCostCenters();
        showMessage('ลบศูนย์ต้นทุนสำเร็จ', 'success');
      } else {
        const error = await res.json();
        showMessage(error.msg || 'ลบศูนย์ต้นทุนล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('ลบศูนย์ต้นทุนล้มเหลว', 'danger');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'active' ? 'activate' : 'deactivate';
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cost-centers/${id}/${action}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await loadCostCenters();
        showMessage(`${newStatus === 'active' ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}ศูนย์ต้นทุนสำเร็จ`, 'success');
      } else {
        const error = await res.json();
        showMessage(error.msg || `${newStatus === 'active' ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}ล้มเหลว`, 'danger');
      }
    } catch (error) {
      showMessage(`${newStatus === 'active' ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}ล้มเหลว`, 'danger');
    }
  };

  const openEditModal = (center) => {
    setEditingCenter(center);
    setFormData({
      cost_id: center.cost_id,
      cost_name: center.cost_name,
      cost_company: center.cost_company || '',
      cost_status: center.cost_status || 'active'
    });
    setShowEditModal(true);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/';
      return;
    }

    const loadData = async () => {
      await loadCostCenters();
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
            <i className="fas fa-building me-2"></i>
            จัดการศูนย์ต้นทุน
          </h2>
          <p className="text-muted mb-0">จัดการศูนย์ต้นทุนในระบบ E-Procurement</p>
        </div>
        {user?.user_role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus me-2"></i>
            เพิ่มศูนย์ต้นทุน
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
                      รหัส
                    </th>
                    <th>
                      <i className="fas fa-building me-1"></i>
                      ชื่อศูนย์ต้นทุน
                    </th>
                    <th>
                      <i className="fas fa-industry me-1"></i>
                      บริษัท
                    </th>
                    <th>
                      <i className="fas fa-info-circle me-1"></i>
                      สถานะ
                    </th>
                    <th>
                      <i className="fas fa-calendar me-1"></i>
                      สร้างเมื่อ
                    </th>
                    {user?.user_role === 'admin' && (
                      <th style={{ width: '120px' }}>
                        <i className="fas fa-cogs me-1"></i>
                        จัดการ
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {costCenters.length === 0 ? (
                    <tr>
                      <td colSpan={user?.user_role === 'admin' ? '6' : '5'} className="text-center py-4">
                        <i className="fas fa-inbox fa-2x text-muted mb-3"></i>
                        <p className="text-muted">ไม่มีข้อมูลศูนย์ต้นทุน</p>
                      </td>
                    </tr>
                  ) : (
                    costCenters.map(center => (
                      <tr key={center._id}>
                        <td>
                          <div>
                            <h6 className="mb-0">{center.cost_id}</h6>
                            <small className="text-muted">ID: {center._id.slice(-6)}</small>
                          </div>
                        </td>
                        <td>
                          <h6 className="mb-0">{center.cost_name}</h6>
                        </td>
                        <td>
                          <span className="badge bg-info">
                            {center.cost_company || '-'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${center.cost_status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
                            {center.cost_status === 'active' ? 'ใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(center.createdAt).toLocaleDateString('th-TH')}
                          </small>
                        </td>
                        {user?.user_role === 'admin' && (
                          <td>
                            <div className="btn-group" role="group">
                              <button 
                                className="btn btn-sm btn-outline-primary" 
                                onClick={() => openEditModal(center)}
                                title="แก้ไข"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button 
                                className={`btn btn-sm ${center.cost_status === 'active' ? 'btn-outline-warning' : 'btn-outline-success'}`}
                                onClick={() => handleToggleStatus(center._id, center.cost_status)}
                                title={center.cost_status === 'active' ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                              >
                                <i className={`fas fa-${center.cost_status === 'active' ? 'pause' : 'play'}`}></i>
                              </button>
                              <button 
                                className="btn btn-sm btn-outline-danger" 
                                onClick={() => handleDeleteCostCenter(center._id)}
                                title="ลบ"
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            </div>
                          </td>
                        )}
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
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-plus me-2"></i>
                  เพิ่มศูนย์ต้นทุนใหม่
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleAddCostCenter}>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-hashtag me-1"></i>
                      รหัสศูนย์ต้นทุน
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="กรอกรหัสศูนย์ต้นทุน"
                      value={formData.cost_id}
                      onChange={(e) => setFormData({...formData, cost_id: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-building me-1"></i>
                      ชื่อศูนย์ต้นทุน
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="กรอกชื่อศูนย์ต้นทุน"
                      value={formData.cost_name}
                      onChange={(e) => setFormData({...formData, cost_name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-industry me-1"></i>
                      บริษัท
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="กรอกชื่อบริษัท"
                      value={formData.cost_company}
                      onChange={(e) => setFormData({...formData, cost_company: e.target.value})}
                    />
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
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-edit me-2"></i>
                  แก้ไขศูนย์ต้นทุน
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEditCostCenter}>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-hashtag me-1"></i>
                      รหัสศูนย์ต้นทุน
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="กรอกรหัสศูนย์ต้นทุน"
                      value={formData.cost_id}
                      onChange={(e) => setFormData({...formData, cost_id: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-building me-1"></i>
                      ชื่อศูนย์ต้นทุน
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="กรอกชื่อศูนย์ต้นทุน"
                      value={formData.cost_name}
                      onChange={(e) => setFormData({...formData, cost_name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-industry me-1"></i>
                      บริษัท
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="กรอกชื่อบริษัท"
                      value={formData.cost_company}
                      onChange={(e) => setFormData({...formData, cost_company: e.target.value})}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-info-circle me-1"></i>
                      สถานะ
                    </label>
                    <select 
                      className="form-select"
                      value={formData.cost_status}
                      onChange={(e) => setFormData({...formData, cost_status: e.target.value})}
                    >
                      <option value="active">ใช้งาน</option>
                      <option value="inactive">ปิดใช้งาน</option>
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
    </div>
  );
}
