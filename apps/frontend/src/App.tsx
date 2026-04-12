import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AuthProvider } from "@/hooks/use-auth"
import { ThemeProvider } from "@/hooks/use-theme"
import { Toaster } from "@/components/ui/toaster"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"

// Auth pages
import { LoginPage } from "@/pages/auth/login"
import { RegisterPage } from "@/pages/auth/register"

// Dashboard pages
import { DashboardPage } from "@/pages/dashboard"
import { ProductsPage } from "@/pages/products"
import { PlansPage } from "@/pages/plans"
import { ClientsPage } from "@/pages/clients"
import { DevicesPage } from "@/pages/devices"
import { SubscriptionsPage } from "@/pages/subscriptions"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/plans" element={<PlansPage />} />
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/devices" element={<DevicesPage />} />
                <Route path="/subscriptions" element={<SubscriptionsPage />} />
              </Route>

              {/* Redirect root to dashboard */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
