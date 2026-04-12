import axios from "axios"
import type {
  Product,
  Plan,
  Client,
  Device,
  Subscription,
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  DashboardStats,
} from "@/types"

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Add auth token interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      window.location.href = "/login"
    }
    return Promise.reject(error)
  }
)

// Auth endpoints
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/login", credentials)
    return data
  },
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/register", credentials)
    return data
  },
}

// Products endpoints
export const productsApi = {
  getAll: async (): Promise<Product[]> => {
    const { data } = await api.get<Product[]>("/products")
    return data
  },
  getById: async (id: number): Promise<Product> => {
    const { data } = await api.get<Product>(`/products/${id}`)
    return data
  },
  create: async (product: Omit<Product, "id" | "createdAt">): Promise<Product> => {
    const { data } = await api.post<Product>("/products", product)
    return data
  },
  update: async (id: number, product: Partial<Product>): Promise<Product> => {
    const { data } = await api.put<Product>(`/products/${id}`, product)
    return data
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/products/${id}`)
  },
}

// Plans endpoints
export const plansApi = {
  getAll: async (): Promise<Plan[]> => {
    const { data } = await api.get<Plan[]>("/plans")
    return data
  },
  getById: async (id: number): Promise<Plan> => {
    const { data } = await api.get<Plan>(`/plans/${id}`)
    return data
  },
  create: async (plan: Omit<Plan, "id" | "createdAt">): Promise<Plan> => {
    const { data } = await api.post<Plan>("/plans", plan)
    return data
  },
  update: async (id: number, plan: Partial<Plan>): Promise<Plan> => {
    const { data } = await api.put<Plan>(`/plans/${id}`, plan)
    return data
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/plans/${id}`)
  },
}

// Clients endpoints
export const clientsApi = {
  getAll: async (): Promise<Client[]> => {
    const { data } = await api.get<Client[]>("/clients")
    return data
  },
  getById: async (id: number): Promise<Client> => {
    const { data } = await api.get<Client>(`/clients/${id}`)
    return data
  },
  create: async (client: Omit<Client, "id" | "createdAt">): Promise<Client> => {
    const { data } = await api.post<Client>("/clients", client)
    return data
  },
  update: async (id: number, client: Partial<Client>): Promise<Client> => {
    const { data } = await api.put<Client>(`/clients/${id}`, client)
    return data
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/clients/${id}`)
  },
}

// Devices endpoints
export const devicesApi = {
  getAll: async (): Promise<Device[]> => {
    const { data } = await api.get<Device[]>("/devices")
    return data
  },
  getById: async (id: number): Promise<Device> => {
    const { data } = await api.get<Device>(`/devices/${id}`)
    return data
  },
  update: async (id: number, device: Partial<Device>): Promise<Device> => {
    const { data } = await api.put<Device>(`/devices/${id}`, device)
    return data
  },
  toggleActive: async (id: number, isActive: boolean): Promise<Device> => {
    const { data } = await api.put<Device>(`/devices/${id}`, { isActive })
    return data
  },
}

// Subscriptions endpoints
export const subscriptionsApi = {
  getAll: async (): Promise<Subscription[]> => {
    const { data } = await api.get<Subscription[]>("/subscriptions")
    return data
  },
  getById: async (id: number): Promise<Subscription> => {
    const { data } = await api.get<Subscription>(`/subscriptions/${id}`)
    return data
  },
  create: async (subscription: Omit<Subscription, "id" | "createdAt">): Promise<Subscription> => {
    const { data } = await api.post<Subscription>("/subscriptions", subscription)
    return data
  },
  update: async (id: number, subscription: Partial<Subscription>): Promise<Subscription> => {
    const { data } = await api.put<Subscription>(`/subscriptions/${id}`, subscription)
    return data
  },
}

// Dashboard endpoints
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const { data } = await api.get<DashboardStats>("/dashboard/stats")
    return data
  },
}
