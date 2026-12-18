import { Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LostItemsPage from './pages/LostItemsPage.jsx';
import FoundItemsPage from './pages/FoundItemsPage.jsx';
import ReportItemPage from './pages/ReportItemPage.jsx';
import ItemDetailsPage from './pages/ItemDetailsPage.jsx';
import MyClaimsPage from './pages/MyClaimsPage.jsx';
import IncomingClaimsPage from './pages/IncomingClaimsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/lost" element={<LostItemsPage />} />
          <Route path="/found" element={<FoundItemsPage />} />
          <Route path="/report" element={<ReportItemPage />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route path="/items/:id/edit" element={<ReportItemPage />} />
          <Route path="/claims/mine" element={<MyClaimsPage />} />
          <Route path="/claims/incoming" element={<IncomingClaimsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
