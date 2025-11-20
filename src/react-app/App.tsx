import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import HomePage from "@/react-app/pages/Home";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import DashboardPage from "@/react-app/pages/Dashboard";
import ProfileSetupPage from "@/react-app/pages/ProfileSetup";
import ProfilePage from "@/react-app/pages/Profile";
import ProjectsPage from "@/react-app/pages/Projects";
import ListingsPage from "@/react-app/pages/Listings";
import ListingDetailPage from "@/react-app/pages/ListingDetail";
import CommunitiesPage from "@/react-app/pages/Communities";
import CommunityDetailPage from "@/react-app/pages/CommunityDetail";
import ApplicationsPage from "@/react-app/pages/Applications";
import BookmarksPage from "@/react-app/pages/Bookmarks";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile/setup" element={<ProfileSetupPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/listings" element={<ListingsPage />} />
          <Route path="/listings/:id" element={<ListingDetailPage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/communities/:id" element={<CommunityDetailPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
