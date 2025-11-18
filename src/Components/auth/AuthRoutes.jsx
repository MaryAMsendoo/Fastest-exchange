import { Route, Routes } from "react-router-dom";
import CompleteSignup from "./CompleteSignup";
import Login from "./Login";
import CreatePassword from "./CreatePassword";
import SignUp from "./SignUp";
import CheckYourMail from "./CheckYourMail";
import CreatePin from "./CreatePin";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "../../pages/ResetPassword";
import CreateNewPassword from "../../pages/CreateNewPassword";

export default function AuthRoutes() {
  return (
    <Routes>
      {/* Sign Up routes */}
      <Route path="/" element={<Login />} />
      <Route path="/sign-up" element={<SignUp />} />
      <Route path="/confirm-email" element={<CheckYourMail />} />
      <Route path="/create-password" element={<CreatePassword />} />
      <Route path="/complete-signup" element={<CompleteSignup />} />
      {/* <Route path='/create-pin' element={<CreatePin />} /> */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      {/* Password reset flow for unauthenticated users */}
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/reset-password/create-new-password"
        element={<CreateNewPassword />}
      />
    </Routes>
  );
}
