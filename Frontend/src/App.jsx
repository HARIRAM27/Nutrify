import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import RippleGrid from './components/reactbits/RippleGrid';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import AppLayout from './components/common/AppLayout';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import NotFound from './pages/NotFound';

import Dashboard from './pages/user/Dashboard';
import Foods from './pages/user/Foods';
import FoodDetails from './pages/user/FoodDetails';
import AddFood from './pages/user/AddFood';
import MyTrack from './pages/user/MyTrack';
import DailyTrack from './pages/user/DailyTrack';

import AdminDashboard from './pages/admin/AdminDashboard';
import Users from './pages/admin/Users';
import AddDish from './pages/admin/AddDish';
import { toIsoDateInput } from './utils/nutrition';

function AppRoutes() {
  const todayIso = toIsoDateInput(new Date());
  const { isDark } = useTheme();

  return (
    <BrowserRouter>
      <div className="global-ripple-bg" aria-hidden="true">
        <RippleGrid
          color={isDark ? '#ef4444' : '#C53030'}
          variant="lines"
          cellSize={48}
          lineWidth={1}
          glow={0.55}
          rippleStrength={0.9}
          rippleSpeed={1}
          rippleSize={1}
          autoRipple="center"
          rippleInterval={2.8}
          tilt={0}
          rotation={0}
          fade={0.5}
          opacity={isDark ? 0.35 : 0.42}
          mouseInteraction
          clickRipple
          intro
          lightMode={!isDark}
        />
      </div>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Authenticated Routes (User & Admin) */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/foods" element={<Foods />} />
                <Route path="/foods/:name" element={<FoodDetails />} />
                <Route path="/add-food" element={<AddFood />} />
                <Route path="/my-track" element={<MyTrack />} />
                <Route
                  path="/daily-track"
                  element={<Navigate to={`/daily-track/${todayIso}`} replace />}
                />
                <Route path="/daily-track/:date" element={<DailyTrack />} />

                {/* Admin Only Routes */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<Users />} />
                  <Route path="/admin/add-dish" element={<AddDish />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;
