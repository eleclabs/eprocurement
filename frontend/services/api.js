const API_BASE = "http://localhost:8000";

// ================= AUTH =================
export const register = async (data) => {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const login = async (data) => {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getMe = async (token) => {
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// ================= USER =================
export const getUsers = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = `${API_BASE}/api/admin/users${queryString ? '?' + queryString : ''}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getUserProfile = async (token) => {
  const res = await fetch(`${API_BASE}/api/user/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const updateUser = async (id, data, token) => {
  const res = await fetch(`${API_BASE}/api/admin/users/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteUser = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/admin/users/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// ================= ADMIN =================
export const getAdmins = async (token) => {
  const res = await fetch(`${API_BASE}/api/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// ================= CATEGORY =================
export const getCategories = async (token) => {
  const res = await fetch(`${API_BASE}/api/categories/categories`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.json();
};

export const addCategory = async (data, token) => {
  const res = await fetch(`${API_BASE}/api/categories/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updateCategory = async (id, data, token) => {
  const res = await fetch(`${API_BASE}/api/categories/categories/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteCategory = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/categories/categories/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getCategoryDetail = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/categories/categories/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// ================= PRODUCT =================
export const getProducts = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = `${API_BASE}/api/products${queryString ? '?' + queryString : ''}`;
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.json();
};

export const addProduct = async (data, token) => {
  const res = await fetch(`${API_BASE}/api/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updateProduct = async (id, data, token) => {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteProduct = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getProductDetail = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// ================= ORDER =================
export const getOrders = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = `${API_BASE}/api/orders${queryString ? '?' + queryString : ''}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const createOrder = async (data, token) => {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updateOrder = async (id, data, token) => {
  const res = await fetch(`${API_BASE}/api/orders/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteOrder = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/orders/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getOrderDetail = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// ================= COST CENTER =================
export const getCostCenters = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = `${API_BASE}/api/cost-centers/cost-centers${queryString ? '?' + queryString : ''}`;
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.json();
};

export const addCostCenter = async (data, token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updateCostCenter = async (id, data, token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteCostCenter = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getCostCenterDetail = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getCostCenterStats = async (token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const activateCostCenter = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers/${id}/activate`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const deactivateCostCenter = async (id, token) => {
  const res = await fetch(`${API_BASE}/api/cost-centers/cost-centers/${id}/deactivate`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};