import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { fetchCurrentUser } from "./store/authSlice";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Problems from "./pages/Problems";
import ProblemPage from "./pages/ProblemPage";
import Contests from "./pages/Contests";
import ContestPage from "./pages/ContestPage";
import Discussions from "./pages/Discussions";
import DiscussionPage from "./pages/DiscussionPage";
import Profile from "./pages/Profile";
import AuthPage from "./pages/AuthPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import NotFound from "./pages/NotFound";

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center text-slate-300">
        Loading YoCodes...
      </div>
    );
  }

  return (
    <>
      <Layout />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/problems"
          element={user ? <Problems /> : <Navigate to="/signin" replace />}
        />
        <Route
          path="/problems/:slug"
          element={user ? <ProblemPage /> : <Navigate to="/signin" replace />}
        />
        <Route path="/contests" element={<Contests />} />
        <Route path="/contests/:id" element={<ContestPage />} />
        <Route path="/discuss" element={<Discussions />} />
        <Route path="/discuss/:id" element={<DiscussionPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/signin" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="register" />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
