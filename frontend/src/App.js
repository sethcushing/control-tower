import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/isct/ProtectedRoute";
import { SiteGate } from "@/components/isct/SiteGate";
import Landing from "@/pages/Landing";
import AppDetail from "@/pages/AppDetail";
import Login from "@/pages/Login";
import ChangePassword from "@/pages/ChangePassword";
import Portal from "@/pages/Portal";
import Admin from "@/pages/Admin";
import Present from "@/pages/Present";

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SiteGate><Landing /></SiteGate>} />
            <Route path="/apps/:slug" element={<SiteGate><AppDetail /></SiteGate>} />
            <Route path="/present" element={<SiteGate><Present /></SiteGate>} />
            <Route path="/login" element={<Login />} />
            <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
            <Route path="/portal" element={<ProtectedRoute><Portal /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster theme="dark" position="bottom-right" />
      </AuthProvider>
    </div>
  );
}

export default App;
