'use client';

import { useState, useEffect } from 'react';

export default function ProductsPage() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({ 
    pd_name: '', 
    pd_price: '', 
    cat_id: '', 
    pd_qty: 0,
    pd_description: '',
    pd_image: ''
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const loadProducts = async () => {
    setPageLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProducts(data.products || data || []);
    } catch (error) {
      showMessage('โหลดสินค้าล้มเหลว', 'danger');
    } finally {
      setPageLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setCategories(data.categories || data || []);
    } catch (error) {
      showMessage('โหลดหมวดหมู่ล้มเหลว', 'danger');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          pd_price: parseFloat(formData.pd_price),
          pd_qty: parseInt(formData.pd_qty) || 0
        })
      });
      
      if (res.ok) {
        await loadProducts();
        showMessage('เพิ่มสินค้าสำเร็จ', 'success');
        setShowModal(false);
        setFormData({ pd_name: '', pd_price: '', cat_id: '', pd_qty: 0, pd_description: '', pd_image: '' });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'เพิ่มสินค้าล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('เพิ่มสินค้าล้มเหลว', 'danger');
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${editingProduct._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          pd_price: parseFloat(formData.pd_price),
          pd_qty: parseInt(formData.pd_qty) || 0
        })
      });
      
      if (res.ok) {
        await loadProducts();
        showMessage('แก้ไขสินค้าสำเร็จ', 'success');
        setShowEditModal(false);
        setEditingProduct(null);
        setFormData({ pd_name: '', pd_price: '', cat_id: '', pd_qty: 0, pd_description: '', pd_image: '' });
      } else {
        const error = await res.json();
        showMessage(error.msg || 'แก้ไขสินค้าล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('แก้ไขสินค้าล้มเหลว', 'danger');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('ลบสินค้านี้?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        await loadProducts();
        showMessage('ลบสินค้าสำเร็จ', 'success');
      } else {
        const error = await res.json();
        showMessage(error.msg || 'ลบสินค้าล้มเหลว', 'danger');
      }
    } catch (error) {
      showMessage('ลบสินค้าล้มเหลว', 'danger');
    }
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      pd_name: product.pd_name,
      pd_price: product.pd_price,
      cat_id: product.cat_id?._id || '',
      pd_qty: product.pd_qty || 0,
      pd_description: product.pd_description || '',
      pd_image: product.pd_image || ''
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
      await Promise.all([loadProducts(), loadCategories()]);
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
            <i className="fas fa-box me-2"></i>
            จัดการสินค้า
          </h2>
          <p className="text-muted mb-0">จัดการสินค้าในระบบ E-Procurement</p>
        </div>
        {user?.user_role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus me-2"></i>
            เพิ่มสินค้า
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
                      <i className="fas fa-image me-1"></i>
                      สินค้า
                    </th>
                    <th>
                      <i className="fas fa-tag me-1"></i>
                      หมวดหมู่
                    </th>
                    <th>
                      <i className="fas fa-dollar-sign me-1"></i>
                      ราคา
                    </th>
                    <th>
                      <i className="fas fa-cubes me-1"></i>
                      จำนวน
                    </th>
                    <th>
                      <i className="fas fa-align-left me-1"></i>
                      รายละเอียด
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
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={user?.user_role === 'admin' ? '7' : '6'} className="text-center py-4">
                        <i className="fas fa-inbox fa-2x text-muted mb-3"></i>
                        <p className="text-muted">ไม่มีข้อมูลสินค้า</p>
                      </td>
                    </tr>
                  ) : (
                    products.map(pro => (
                      <tr key={pro._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {pro.pd_image && (Array.isArray(pro.pd_image) ? pro.pd_image[0]?.url : pro.pd_image) && (
                              <img 
                                src={Array.isArray(pro.pd_image) ? pro.pd_image[0]?.url : pro.pd_image}
                                alt={pro.pd_name}
                                className="me-2 rounded"
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                              />
                            )}
                            <div>
                              <h6 className="mb-0">{pro.pd_name}</h6>
                              <small className="text-muted">ID: {pro._id?.slice(-6) || pro.pd_id}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-info">
                            {pro.cat_id?.cat_name || '-'}
                          </span>
                        </td>
                        <td>
                          <h5 className="text-success mb-0">
                            ฿{pro.pd_price?.toLocaleString()}
                          </h5>
                        </td>
                        <td>
                          <span className={`badge ${pro.pd_qty > 0 ? 'bg-success' : 'bg-danger'}`}>
                            {pro.pd_qty || 0} ชิ้น
                          </span>
                        </td>
                        <td>
                          <span className="text-truncate d-block" style={{ maxWidth: '200px' }}>
                            {pro.pd_description || '-'}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(pro.createdAt).toLocaleDateString('th-TH')}
                          </small>
                        </td>
                        {user?.user_role === 'admin' && (
                          <td>
                            <div className="btn-group" role="group">
                              <button 
                                className="btn btn-sm btn-outline-primary" 
                                onClick={() => openEditModal(pro)}
                                title="แก้ไข"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button 
                                className="btn btn-sm btn-outline-danger" 
                                onClick={() => handleDeleteProduct(pro._id)}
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
                  เพิ่มสินค้าใหม่
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleAddProduct}>
                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label className="form-label">
                        <i className="fas fa-tag me-1"></i>
                        ชื่อสินค้า
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="กรอกชื่อสินค้า"
                        value={formData.pd_name}
                        onChange={(e) => setFormData({...formData, pd_name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-tags me-1"></i>
                        หมวดหมู่
                      </label>
                      <select 
                        className="form-select"
                        value={formData.cat_id}
                        onChange={(e) => setFormData({...formData, cat_id: e.target.value})}
                        required
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat._id}>{cat.cat_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-dollar-sign me-1"></i>
                        ราคา
                      </label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        value={formData.pd_price}
                        onChange={(e) => setFormData({...formData, pd_price: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-cubes me-1"></i>
                        จำนวน
                      </label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="0"
                        min="0"
                        value={formData.pd_qty}
                        onChange={(e) => setFormData({...formData, pd_qty: e.target.value})}
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-image me-1"></i>
                        รูปภาพ (URL)
                      </label>
                      <input 
                        type="url" 
                        className="form-control" 
                        placeholder="https://example.com/image.jpg"
                        value={formData.pd_image}
                        onChange={(e) => setFormData({...formData, pd_image: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-align-left me-1"></i>
                      รายละเอียดสินค้า
                    </label>
                    <textarea 
                      className="form-control" 
                      rows="3"
                      placeholder="กรอกรายละเอียดสินค้า"
                      value={formData.pd_description}
                      onChange={(e) => setFormData({...formData, pd_description: e.target.value})}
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
                  แก้ไขสินค้า
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEditProduct}>
                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label className="form-label">
                        <i className="fas fa-tag me-1"></i>
                        ชื่อสินค้า
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="กรอกชื่อสินค้า"
                        value={formData.pd_name}
                        onChange={(e) => setFormData({...formData, pd_name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-tags me-1"></i>
                        หมวดหมู่
                      </label>
                      <select 
                        className="form-select"
                        value={formData.cat_id}
                        onChange={(e) => setFormData({...formData, cat_id: e.target.value})}
                        required
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat._id}>{cat.cat_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-dollar-sign me-1"></i>
                        ราคา
                      </label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        value={formData.pd_price}
                        onChange={(e) => setFormData({...formData, pd_price: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-cubes me-1"></i>
                        จำนวน
                      </label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="0"
                        min="0"
                        value={formData.pd_qty}
                        onChange={(e) => setFormData({...formData, pd_qty: e.target.value})}
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        <i className="fas fa-image me-1"></i>
                        รูปภาพ (URL)
                      </label>
                      <input 
                        type="url" 
                        className="form-control" 
                        placeholder="https://example.com/image.jpg"
                        value={formData.pd_image}
                        onChange={(e) => setFormData({...formData, pd_image: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-align-left me-1"></i>
                      รายละเอียดสินค้า
                    </label>
                    <textarea 
                      className="form-control" 
                      rows="3"
                      placeholder="กรอกรายละเอียดสินค้า"
                      value={formData.pd_description}
                      onChange={(e) => setFormData({...formData, pd_description: e.target.value})}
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
