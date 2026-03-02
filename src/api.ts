const API_URL = "/api";

export const api = {
  async fetch(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Something went wrong");
    }
    return response.json();
  },

  auth: {
    login: (data: any) => api.fetch("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    me: () => api.fetch("/auth/me"),
    register: (data: any) => api.fetch("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  },

  branches: {
    list: () => api.fetch("/branches"),
    create: (data: any) => api.fetch("/branches", { method: "POST", body: JSON.stringify(data) }),
  },

  products: {
    list: (branchId?: string) => api.fetch(`/products${branchId ? `?branchId=${branchId}` : ""}`),
    create: (data: any) => api.fetch("/products", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => api.fetch(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  },

  sales: {
    list: (branchId?: string) => api.fetch(`/sales${branchId ? `?branchId=${branchId}` : ""}`),
    create: (data: any) => api.fetch("/sales", { method: "POST", body: JSON.stringify(data) }),
  },

  deliveries: {
    list: () => api.fetch("/deliveries"),
    updateStatus: (id: string, status: string) => api.fetch(`/deliveries/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },

  returns: {
    list: () => api.fetch("/returns"),
    create: (data: any) => api.fetch("/returns", { method: "POST", body: JSON.stringify(data) }),
  },

  debts: {
    list: () => api.fetch("/debts"),
    addPayment: (id: string, amount: number) => api.fetch(`/debts/${id}/payments`, { method: "POST", body: JSON.stringify({ amount }) }),
  },

  stats: {
    get: () => api.fetch("/stats"),
  },
};
