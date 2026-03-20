'use client';

import { useState, useEffect } from 'react';

export default function UsersPage() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ 
    user_first_name: '', 
    user_last_name: '', 
    user_email: '',
    user_role: 'requester',
    user_phone: '',
    user_address: '',
    user_postal_code: ''
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const loadUsers = async () => {
    setPageLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setUsers(data.users || data || []);
    } catch (error) {
      showMessage('โหลดผู้ใช้ล้มเหลว', 'danger');
    } finally {
      setPageLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          password: 'temp123456' // Default password for admin-created users
        })
      });
      
      if (res.ok) {
        await loadUsers();
        showMessage('เพิ่มผู้ใช้สำเร็จ', 'success');
        setShowModal(false);
        setFormData({ 
          user_first_name: '', 
          user_last_name: '', 
          user_email: '',
          user_role: 'requester',
          user_phone: '',
          user_address: '',
          user_postal_code: ''
        });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'เพิ่มผู้ใช้ล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('เพิ่มผู้ใช้ล้มเหลว', 'danger');
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${editingUser._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadUsers();
        showMessage('แก้ไขผู้ใช้สำเร็จ', 'success');
        setShowEditModal(false);
        setEditingUser(null);
        setFormData({ 
          user_first_name: '', 
          user_last_name: '', 
          user_email: '',
          user_role: 'requester',
          user_phone: '',
          user_address: '',
          user_postal_code: ''
        });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'แก้ไขผู้ใช้ล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('แก้ไขผู้ใช้ล้มเหลว', 'danger');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('ลบผู้ใช้นี้? ข้อมูลทั้งหมดจะถูกลบ')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await loadUsers();
        showMessage('ลบผู้ใช้สำเร็จ', 'success');
      } else {
        const error = await res.json();
        showMessage(error.msg || 'ลบผู้ใช้ล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('ลบผู้ใช้ล้มเหลว', 'danger');
    }
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      user_first_name: user.user_first_name,
      user_last_name: user.user_last_name,
      user_email: user.user_email,
      user_role: user.user_role,
      user_phone: user.user_phone || '',
      user_address: user.user_address || '',
      user_postal_code: user.user_postal_code || ''
    });
    setShowEditModal(true);
  };

  const openDetailModal = (user) => {
    setSelectedUser(user);
    setShowDetailModal(true);
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      'admin': { class: 'bg-danger', text: 'ผู้ดูแลระบบ' },
      'approver': { class: 'bg-warning', text: 'ผู้อนุมัติ' },
      'requester': { class: 'bg-secondary', text: 'ผู้ขอซื้อ' }
    };
    
    const config = roleConfig[role] || roleConfig['requester'];
    return <span className={`badge ${config.class}`}>{config.text}</span>;
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/';
      return;
    }

    const loadData = async () => {
      await loadUsers();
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
            <i className="fas fa-users me-2"></i>
            จัดการผู้ใช้งาน
          </h2>
          <p className="text-muted mb-0">จัดการผู้ใช้งานในระบบ E-Procurement</p>
        </div>
        {user?.user_role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-user-plus me-2"></i>
            เพิ่มผู้ใช้งาน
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
                      <i className="fas fa-user me-1"></i>
                      ชื่อ-นามสกุล
                    </th>
                    <th>
                      <i className="fas fa-envelope me-1"></i>
                      อีเมล
                    </th>
                    <th>
                      <i className="fas fa-phone me-1"></i>
                      เบอร์โทรศัพท์
                    </th>
                    <th>
                      <i className="fas fa-user-tag me-1"></i>
                      บทบาท
                    </th>
                    <th>
                      <i className="fas fa-check-circle me-1"></i>
                      สถานะ
                    </th>
                    <th>
                      <i className="fas fa-calendar me-1"></i>
                      สมัครเมื่อ
                    </th>
                    <th style={{ width: '120px' }}>
                      <i className="fas fa-cogs me-1"></i>
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4">
                        <i className="fas fa-user-slash fa-2x text-muted mb-3"></i>
                        <p className="text-muted">ไม่มีข้อมูลผู้ใช้งาน</p>
                      </td>
                    </tr>
                  ) : (
                    users.map(u => (
                      <tr key={u._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" 
                                 style={{ width: '40px', height: '40px', fontSize: '14px' }}>
                              {u.user_first_name?.charAt(0)}{u.user_last_name?.charAt(0)}
                            </div>
                            <div>
                              <h6 className="mb-0">{u.user_first_name} {u.user_last_name}</h6>
                              <small className="text-muted">ID: {u._id.slice(-6)}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <div className="text-truncate" style={{ maxWidth: '200px' }}>
                              {u.user_email}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="text-muted">
                            {u.user_phone || '-'}
                          </span>
                        </td>
                        <td>
                          {getRoleBadge(u.user_role)}
                        </td>
                        <td>
                          <span className={`badge ${u.emailVerified ? 'bg-success' : 'bg-warning'}`}>
                            {u.emailVerified ? 'ยืนยันแล้ว' : 'รอยืนยัน'}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(u.createdAt).toLocaleDateString('th-TH')}
                          </small>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button 
                              className="btn btn-sm btn-outline-info" 
                              onClick={() => openDetailModal(u)}
                              title="ดูรายละเอียด"
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                            {user?.user_role === 'admin' && (
                              <>
                                <button 
                                  className="btn btn-sm btn-outline-primary" 
                                  onClick={() => openEditModal(u)}
                                  title="แก้ไข"
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button 
                                  className="btn btn-sm btn-outline-danger" 
                                  onClick={() => handleDeleteUser(u._id)}
                                  title="ลบ"
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              </>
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
                  <i className="fas fa-user-plus me-2"></i>
                  เพิ่มผู้ใช้งานใหม่
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleAddUser}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-user me-1"></i>
                        ชื่อ
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="กรอกชื่อจริง"
                        value={formData.user_first_name}
                        onChange={(e) => setFormData({...formData, user_first_name: e.target.value})}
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
                        placeholder="กรอกนามสกุล"
                        value={formData.user_last_name}
                        onChange={(e) => setFormData({...formData, user_last_name: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-envelope me-1"></i>
                        อีเมล
                      </label>
                      <input 
                        type="email" 
                        className="form-control" 
                        placeholder="อีเมลของผู้ใช้"
                        value={formData.user_email}
                        onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-phone me-1"></i>
                        เบอร์โทรศัพท์
                      </label>
                      <input 
                        type="tel" 
                        className="form-control" 
                        placeholder="เบอร์โทรศัพท์"
                        value={formData.user_phone}
                        onChange={(e) => setFormData({...formData, user_phone: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-user-tag me-1"></i>
                        บทบาท
                      </label>
                      <select 
                        className="form-select"
                        value={formData.user_role}
                        onChange={(e) => setFormData({...formData, user_role: e.target.value})}
                        required
                      >
                        <option value="requester">ผู้ขอซื้อ</option>
                        <option value="approver">ผู้อนุมัติ</option>
                        <option value="admin">ผู้ดูแลระบบ</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-mail-bulk me-1"></i>
                        รหัสไปรษณีย์
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="รหัสไปรษณีย์"
                        value={formData.user_postal_code}
                        onChange={(e) => setFormData({...formData, user_postal_code: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-map-marker-alt me-1"></i>
                      ที่อยู่
                    </label>
                    <textarea 
                      className="form-control" 
                      rows="2"
                      placeholder="ที่อยู่ของผู้ใช้"
                      value={formData.user_address}
                      onChange={(e) => setFormData({...formData, user_address: e.target.value})}
                    />
                  </div>
                  
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle me-2"></i>
                    รหัสผ่านเริ่มต้นจะถูกตั้งค่าเป็น: <strong>temp123456</strong>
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
                  แก้ไขผู้ใช้งาน
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEditUser}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-user me-1"></i>
                        ชื่อ
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="กรอกชื่อจริง"
                        value={formData.user_first_name}
                        onChange={(e) => setFormData({...formData, user_first_name: e.target.value})}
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
                        placeholder="กรอกนามสกุล"
                        value={formData.user_last_name}
                        onChange={(e) => setFormData({...formData, user_last_name: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-envelope me-1"></i>
                        อีเมล
                      </label>
                      <input 
                        type="email" 
                        className="form-control" 
                        placeholder="อีเมลของผู้ใช้"
                        value={formData.user_email}
                        onChange={(e) => setFormData({...formData, user_email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-phone me-1"></i>
                        เบอร์โทรศัพท์
                      </label>
                      <input 
                        type="tel" 
                        className="form-control" 
                        placeholder="เบอร์โทรศัพท์"
                        value={formData.user_phone}
                        onChange={(e) => setFormData({...formData, user_phone: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-user-tag me-1"></i>
                        บทบาท
                      </label>
                      <select 
                        className="form-select"
                        value={formData.user_role}
                        onChange={(e) => setFormData({...formData, user_role: e.target.value})}
                        required
                      >
                        <option value="requester">ผู้ขอซื้อ</option>
                        <option value="approver">ผู้อนุมัติ</option>
                        <option value="admin">ผู้ดูแลระบบ</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-mail-bulk me-1"></i>
                        รหัสไปรษณีย์
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="รหัสไปรษณีย์"
                        value={formData.user_postal_code}
                        onChange={(e) => setFormData({...formData, user_postal_code: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-map-marker-alt me-1"></i>
                      ที่อยู่
                    </label>
                    <textarea 
                      className="form-control" 
                      rows="2"
                      placeholder="ที่อยู่ของผู้ใช้"
                      value={formData.user_address}
                      onChange={(e) => setFormData({...formData, user_address: e.target.value})}
                    />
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
      {showDetailModal && selectedUser && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-eye me-2"></i>
                  รายละเอียดผู้ใช้งาน
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDetailModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="text-center mb-4">
                  <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3" 
                       style={{ width: '80px', height: '80px', fontSize: '32px' }}>
                    {selectedUser.user_first_name?.charAt(0)}{selectedUser.user_last_name?.charAt(0)}
                  </div>
                  <h5>{selectedUser.user_first_name} {selectedUser.user_last_name}</h5>
                  {getRoleBadge(selectedUser.user_role)}
                </div>
                
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>อีเมล:</strong> {selectedUser.user_email}
                  </div>
                  <div className="col-md-6">
                    <strong>เบอร์โทรศัพท์:</strong> {selectedUser.user_phone || '-'}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>สถานะอีเมล:</strong> {selectedUser.emailVerified ? 'ยืนยันแล้ว' : 'รอยืนยัน'}
                  </div>
                  <div className="col-md-6">
                    <strong>สมัครเมื่อ:</strong> {new Date(selectedUser.createdAt).toLocaleDateString('th-TH')}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-12">
                    <strong>ที่อยู่:</strong> {selectedUser.user_address || '-'}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>รหัสไปรษณีย์:</strong> {selectedUser.user_postal_code || '-'}
                  </div>
                  <div className="col-md-6">
                    <strong>ID:</strong> {selectedUser._id}
                  </div>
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
