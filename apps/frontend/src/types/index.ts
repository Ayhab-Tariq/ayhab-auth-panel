// Types matching Prisma schema

export interface Product {
  id: number
  name: string
  frontend: string
  backend: string
  createdAt: string
  plans?: Plan[]
}

export interface Plan {
  id: number
  title: string
  trailPeriod: number
  validity: number
  productId: number
  product?: Product
  createdAt: string
  subscriptions?: Subscription[]
}

export interface Client {
  id: number
  name: string
  email: string
  createdAt: string
  devices?: Device[]
  subscriptions?: Subscription[]
}

export interface Device {
  id: number
  hardwareId: string
  deviceName: string | null
  isActive: boolean
  clientId: number
  client?: Client
  lastSeenAt: string | null
  createdAt: string
  subscriptionDevices?: SubscriptionDevice[]
}

export interface Subscription {
  id: number
  payment: boolean
  price: number
  clientId: number
  client?: Client
  planId: number
  plan?: Plan
  isActive: boolean
  createdAt: string
  subscriptionDevices?: SubscriptionDevice[]
}

export interface SubscriptionDevice {
  id: number
  isActive: boolean
  deviceId: number
  device?: Device
  subscriptionId: number
  subscription?: Subscription
  expiresAt: string
  createdAt: string
}

// Auth types
export interface User {
  id: number
  name: string
  email: string
}

export interface AuthResponse {
  user: User
  token: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
}

// API Response types
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

// Dashboard stats
export interface DashboardStats {
  totalProducts: number
  totalClients: number
  activeSubscriptions: number
  activeDevices: number
}
