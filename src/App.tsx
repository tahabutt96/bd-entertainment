import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import { RequireAuth } from "./auth/RequireAuth";
import { Layout } from "./components/Layout";
import { Toaster } from "./components/ui";
import { ThemeProvider } from "./theme/ThemeProvider";
import { Home } from "./pages/Home";
import { SignIn } from "./pages/SignIn";
import { Welcome } from "./pages/Welcome";
import { IntroSplash } from "./components/IntroSplash";
import { Verify } from "./pages/Verify";
import { Pending } from "./pages/Pending";
import { Profile } from "./pages/Profile";
import { Events } from "./pages/Events";
import { EventDetail } from "./pages/EventDetail";
import { Pay } from "./pages/Pay";
import { Ideas } from "./pages/Ideas";
import { YearInReview } from "./pages/YearInReview";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminPayments } from "./pages/admin/AdminPayments";
import { AdminEvents } from "./pages/admin/AdminEvents";
import { AdminExpenses } from "./pages/admin/AdminExpenses";
import { AdminMembers } from "./pages/admin/AdminMembers";
import { AdminSettings } from "./pages/admin/AdminSettings";
import { AuthAction } from "./pages/AuthAction";
import { parseAuthAction } from "./lib/auth-action";

export function App() {
  // Arrived from a reset/verify email? Show our own branded page for it.
  const emailLink = parseAuthAction(window.location.search);
  if (emailLink) {
    return (
      <ThemeProvider>
        <AuthAction action={emailLink} />
      </ThemeProvider>
    );
  }
  return (
    <ThemeProvider>
      <IntroSplash />
      <AuthProvider>
        <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/pending" element={<Pending />} />
            <Route path="/verify" element={<Verify />} />
            <Route element={<RequireAuth><Layout /></RequireAuth>}>
              <Route index element={<Home />} />
              <Route path="events" element={<Events />} />
              <Route path="events/:id" element={<EventDetail />} />
              <Route path="pay" element={<Pay />} />
              <Route path="ideas" element={<Ideas />} />
              <Route path="year" element={<YearInReview />} />
              <Route path="profile" element={<Profile />} />
              <Route path="admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
                <Route index element={<Navigate to="payments" replace />} />
                <Route path="payments" element={<AdminPayments />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="expenses" element={<AdminExpenses />} />
                <Route path="members" element={<AdminMembers />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
