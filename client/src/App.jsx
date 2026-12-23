import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import LearningPath from "./pages/LearningPath";
import Lesson from "./pages/Lesson";
import Results from "./pages/Results";
import Review from "./pages/Review";

import { useAuth } from "./context/AuthContext";

function App() {
  const { token } = useAuth();

  return (
    <BrowserRouter>
      <Navbar />

      <div style={{ display: "flex" }}>

        {/* Show Sidebar only when logged in */}
        {token && <Sidebar />}

        <main style={{ flex: 1, padding: "20px" }}>
          <Routes>

            {/* Public Routes */}
            <Route
              path="/"
              element={<h1>Welcome to LanguagePrep</h1>}
            />

            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/learning-path" element={<LearningPath />} />
              <Route path="/lesson/:id" element={<Lesson />} />
              <Route path="/results" element={<Results />} />
              <Route
                path="/review"
                element={<Review />}
              />
            </Route>

          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}

export default App;
