'use client';

import { useState, useEffect } from 'react';

export default function CategoriesPage() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ 
    cat_name: '', 
    cat_description: '',
    cat_image: '',
    parent: ''
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const loadCategories = async () => {
    setPageLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setCategories(data.categories || data || []);
    } catch (error) {
      showMessage('โหลดหมวดหมู่ล้มเหลว', 'danger');
    } finally {
      setPageLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadCategories();
        showMessage('เพิ่มหมวดหมู่สำเร็จ', 'success');
        setShowModal(false);
        setFormData({ cat_name: '', cat_description: '', cat_image: '', parent: '' });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'เพิ่มหมวดหมู่ล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('เพิ่มหมวดหมู่ล้มเหลว', 'danger');
    }
  };

  const handleEditCategory = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/categories/${editingCategory._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        await loadCategories();
        showMessage('แก้ไขหมวดหมู่สำเร็จ', 'success');
        setShowEditModal(false);
        setEditingCategory(null);
        setFormData({ cat_name: '', cat_description: '', cat_image: '', parent: '' });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'แก้ไขหมวดหมู่ล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('แก้ไขหมวดหมู่ล้มเหลว', 'danger');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('ลบหมวดหมู่นี้? ข้อมูลที่เกี่ยวข้องจะถูกลบทั้งหมด')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await loadCategories();
        showMessage('ลบหมวดหมู่สำเร็จ', 'success');
      } else {
        const error = await res.json();
        showMessage(error.msg || 'ลบหมวดหมู่ล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('ลบหมวดหมู่ล้มเหลว', 'danger');
    }
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({
      cat_name: category.cat_name,
      cat_description: category.cat_description || '',
      cat_image: category.cat_image || '',
      parent: category.parent?._id || ''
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
      await loadCategories();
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
            <i className="fas fa-tags me-2"></i>
            จัดการหมวดหมู่
          </h2>
          <p className="text-muted mb-0">จัดการหมวดหมู่สินค้าในระบบ</p>
        </div>
        {user?.user_role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus me-2"></i>
            เพิ่มหมวดหมู่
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
                      ชื่อหมวดหมู่
                    </th>
                    <th>
                      <i className="fas fa-align-left me-1"></i>
                      รายละเอียด
                    </th>
                    <th>
                      <i className="fas fa-sitemap me-1"></i>
                      หมวดหมู่แม่
                    </th>
                    <th>
                      <i className="fas fa-box me-1"></i>
                      สินค้า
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
                  {categories.length === 0 ? (
                    <tr>
                      <td colSpan={user?.user_role === 'admin' ? '6' : '5'} className="text-center py-4">
                        <i className="fas fa-inbox fa-2x text-muted mb-3"></i>
                        <p className="text-muted">ไม่มีข้อมูลหมวดหมู่</p>
                      </td>
                    </tr>
                  ) : (
                    categories.map(cat => (
                      <tr key={cat._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {cat.cat_image && (
                              <img 
                                src={cat.cat_image} 
                                alt={cat.cat_name}
                                className="me-2 rounded"
                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                              />
                            )}
                            <div>
                              <h6 className="mb-0">{cat.cat_name}</h6>
                              <small className="text-muted">ID: {cat._id.slice(-6)}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="text-truncate d-block" style={{ maxWidth: '200px' }}>
                            {cat.cat_description || '-'}
                          </span>
                        </td>
                        <td>
                          <span className="badge bg-info">
                            {cat.parent?.cat_name || 'หมวดหมู่หลัก'}
                          </span>
                        </td>
                        <td>
                          <span className="badge bg-success">{cat.product_count || 0}</span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(cat.createdAt).toLocaleDateString('th-TH')}
                          </small>
                        </td>
                        {user?.user_role === 'admin' && (
                          <td>
                            <div className="btn-group" role="group">
                              <button 
                                className="btn btn-sm btn-outline-primary" 
                                onClick={() => openEditModal(cat)}
                                title="แก้ไข"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button 
                                className="btn btn-sm btn-outline-danger" 
                                onClick={() => handleDeleteCategory(cat._id)}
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
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-plus me-2"></i>
                  เพิ่มหมวดหมู่ใหม่
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleAddCategory}>
                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label className="form-label">
                        <i className="fas fa-tag me-1"></i>
                        ชื่อหมวดหมู่
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="กรอกชื่อหมวดหมู่"
                        value={formData.cat_name}
                        onChange={(e) => setFormData({...formData, cat_name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-sitemap me-1"></i>
                        หมวดหมู่แม่
                      </label>
                      <select 
                        className="form-select"
                        value={formData.parent}
                        onChange={(e) => setFormData({...formData, parent: e.target.value})}
                      >
                        <option value="">ไม่มี (หมวดหมู่หลัก)</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat._id}>{cat.cat_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-align-left me-1"></i>
                      รายละเอียด
                    </label>
                    <textarea 
                      className="form-control" 
                      rows="3"
                      placeholder="กรอกรายละเอียดหมวดหมู่"
                      value={formData.cat_description}
                      onChange={(e) => setFormData({...formData, cat_description: e.target.value})}
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-image me-1"></i>
                      รูปภาพ (URL)
                    </label>
                    <input 
                      type="url" 
                      className="form-control" 
                      placeholder="https://example.com/image.jpg"
                      value={formData.cat_image}
                      onChange={(e) => setFormData({...formData, cat_image: e.target.value})}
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
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-edit me-2"></i>
                  แก้ไขหมวดหมู่
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEditCategory}>
                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label className="form-label">
                        <i className="fas fa-tag me-1"></i>
                        ชื่อหมวดหมู่
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="กรอกชื่อหมวดหมู่"
                        value={formData.cat_name}
                        onChange={(e) => setFormData({...formData, cat_name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-sitemap me-1"></i>
                        หมวดหมู่แม่
                      </label>
                      <select 
                        className="form-select"
                        value={formData.parent}
                        onChange={(e) => setFormData({...formData, parent: e.target.value})}
                      >
                        <option value="">ไม่มี (หมวดหมู่หลัก)</option>
                        {categories.filter(cat => cat._id !== editingCategory?._id).map(cat => (
                          <option key={cat._id} value={cat._id}>{cat.cat_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-align-left me-1"></i>
                      รายละเอียด
                    </label>
                    <textarea 
                      className="form-control" 
                      rows="3"
                      placeholder="กรอกรายละเอียดหมวดหมู่"
                      value={formData.cat_description}
                      onChange={(e) => setFormData({...formData, cat_description: e.target.value})}
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-image me-1"></i>
                      รูปภาพ (URL)
                    </label>
                    <input 
                      type="url" 
                      className="form-control" 
                      placeholder="https://example.com/image.jpg"
                      value={formData.cat_image}
                      onChange={(e) => setFormData({...formData, cat_image: e.target.value})}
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
    </div>
  );
}
