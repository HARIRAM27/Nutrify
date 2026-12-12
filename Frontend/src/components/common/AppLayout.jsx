import { useMemo } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { toIsoDateInput } from '../../utils/nutrition';
import StaggeredMenu from '../reactbits/StaggeredMenu';
import Navbar from './Navbar';
import Footer from './Footer';

export function AppLayout() {
  const { isAdmin, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const todayIso = toIsoDateInput(new Date());

  const menuItems = useMemo(() => {
    const handleLogout = () => {
      logout();
      navigate('/login');
    };

    if (isAdmin) {
      return [
        { label: 'Dashboard', ariaLabel: 'Go to admin dashboard', link: '/admin/dashboard' },
        { label: 'Manage Users', ariaLabel: 'Manage registered users', link: '/admin/users' },
        { label: 'Manage Foods', ariaLabel: 'Browse and manage foods', link: '/foods' },
        { label: 'Add New Dish', ariaLabel: 'Add a new dish', link: '/admin/add-dish' },
        { label: 'Logout', ariaLabel: 'Log out of Nutrify', onClick: handleLogout, danger: true },
      ];
    }

    return [
      { label: 'Dashboard', ariaLabel: 'Go to dashboard', link: '/dashboard' },
      { label: 'Explore Foods', ariaLabel: 'Explore foods', link: '/foods' },
      { label: 'Add Food', ariaLabel: 'Log a meal', link: '/add-food' },
      { label: 'My Food Diary', ariaLabel: 'View my food diary', link: '/my-track' },
      {
        label: 'Nutrition Analytics',
        ariaLabel: 'View daily nutrition analytics',
        link: `/daily-track/${todayIso}`,
      },
      { label: 'Logout', ariaLabel: 'Log out of Nutrify', onClick: handleLogout, danger: true },
    ];
  }, [isAdmin, logout, navigate, todayIso]);

  return (
    <div className="app-shell">
      <StaggeredMenu
        position="right"
        items={menuItems}
        displaySocials={false}
        displayItemNumbering={true}
        hideLogo={true}
        menuButtonColor={isDark ? '#f3f6f4' : '#9b1c1c'}
        openMenuButtonColor={isDark ? '#f3f6f4' : '#9b1c1c'}
        changeMenuColorOnOpen={true}
        colors={['#FEE2E2', '#C53030', '#15803D']}
        accentColor="#C53030"
        isFixed={true}
      />
      <div className="main-area">
        <Navbar />
        <main className="page-content">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default AppLayout;
