import React, { useState } from "react";
import RegNavbar from "../organisms/RegNavbar";
import RegFooter from "../organisms/RegFooter";
import FormRow from "../molecules/FormRow";
import Button from "../atoms/Button";
import ArrowUp from "../atoms/ArrowUp";
import { NavLink, useNavigate } from "react-router-dom";
import SignUpTitle from "../atoms/SignUpTitle";
import { useUser } from "../auth/UserContext";
import usePost from "../../hooks/usePost";
import { TokenManager } from "../../services/api";
import Loading from "../atoms/Loading";
import { toastSuccess, toastError } from "../../services/toastService";
import disabledArrow from "../../assets/disabledarrow.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { login, fetchUser } = useUser();
  const { mutate, loading: hookLoading } = usePost("/auth/login");

  // Combined loading state
  const loading = isSubmitting || hookLoading;

  // Form validation
  const isFormValid = email.trim() && password.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    setSuccess("");
    setIsSubmitting(true);

    if (!email || !password) {
      setLocalError("Email and password are required");
      setIsSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setLocalError("Please enter a valid email address");
      setIsSubmitting(false);
      return;
    }

    try {
      // login
      const result = await mutate({ email, password });

      if (result.access) {
        // Store the access token first
        TokenManager.setAccessToken(result.access);
        TokenManager.setUserEmail(email);

        try {
          // fetch user using email
          const userData = await fetchUser(email);

          if (userData) {
            login(userData);
            setPassword("");

            toastSuccess(result.message || "Login successful!");

            setTimeout(() => {
              setSuccess("");
              navigate("/dashboard");
            }, 2000);
          } else {
            // If fetchUser returns null/undefined but doesn't throw
            toastError("Unable to retrieve user data. Please try again.");
            TokenManager.removeToken(); // Clear the token since user fetch failed
          }
        } catch (fetchError) {
          toastError("Unable to retrieve user data. Please try again.");
          TokenManager.removeToken(); // Clear the token since user fetch failed
        }
      } else {
        toastSuccess(result.message || "Login successful!");
      }
    } catch (err) {
      let errorMsg = "Login failed";

      if (err.response?.data) {
        const errorData = err.response.data;
        if (errorData.detail) errorMsg = errorData.detail;
        else if (errorData.non_field_errors)
          errorMsg = Array.isArray(errorData.non_field_errors)
            ? errorData.non_field_errors[0]
            : errorData.non_field_errors;
        else if (errorData.email)
          errorMsg = Array.isArray(errorData.email)
            ? errorData.email[0]
            : errorData.email;
        else if (errorData.password)
          errorMsg = Array.isArray(errorData.password)
            ? errorData.password[0]
            : errorData.password;
        else if (errorData.message) errorMsg = errorData.message;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setLocalError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const h1 = (
    <>
      <span>Trusted</span> <br />
      <span className="text-[var(--secondary-color)]">
        Financial <br /> Partner
      </span>
      <span> for the</span> <br /> Workforce
    </>
  );

  return (
    <div className="relative pt-10">
      <RegNavbar />

      {/* Show Loading component when submitting */}
      {loading && <Loading />}

      <div className="grid md:grid-cols-2">
        <div className="md:block hidden">
          <SignUpTitle h1={h1} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex h-[80vh] flex-col mb-6 mt-8 items-center justify-center px-[10%]"
        >
          <div className="w-full max-w-md">
            <div className="text-center pb-4">
              <h2 className="text-[var(--primary-color)] text-[2rem] font-[700]">
                Login
              </h2>
              <p className="text-gray-500 text-[1rem]">
                Login with Google or enter your details
              </p>
            </div>

            <FormRow
              inputVariant="underline"
              formVariant="floating"
              labelVariant="default"
              labelText="Email"
              inputProps={{
                type: "email",
                placeholder: "Enter your email",
                value: email,
                onChange: (e) => setEmail(e.target.value),
                disabled: loading,
                required: true,
              }}
            />

            <FormRow
              inputVariant="underline"
              formVariant="floating"
              labelVariant="default"
              labelText="Password"
              inputProps={{
                type: "password",
                placeholder: "Enter your password",
                value: password,
                onChange: (e) => setPassword(e.target.value),
                disabled: loading,
                required: true,
              }}
            />

            {success && (
              <p className="text-green-600 text-sm mt-2">{success}</p>
            )}

            <div className="text-right mt-2 mb-4">
              <NavLink
                to="/forgot-password"
                className="text-[var(--secondary-color)] text-[1rem] hover:text-[var(--primary-color)] transition-colors duration-200"
              >
                Forgot Password?
              </NavLink>
            </div>

            {/* Reactive Login Button */}
            <Button
              type="submit"
              buttonVariant={
                loading || !isFormValid 
                  ? "disabled" 
                  : "primary"
              }
              label={loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Logging in...
                </div>
              ) : "Login"}
              image={
                loading || !isFormValid 
                  ? <img src={disabledArrow} alt="arrow" className="w-6 h-6" />
                  : <ArrowUp />
              }
              className="mt-5 w-full md:mb-4 transition-all duration-200"
              disabled={loading || !isFormValid}
            />

            <p className='text-[1.1rem] mt-3'>
              Don't have account? <NavLink 
                to='/sign-up' 
                className='text-[var(--secondary-color)] hover:text-[var(--primary-color)] transition-colors duration-200'
              >
                Sign Up
              </NavLink>
            </p>
          </div>
        </form>
      </div>
      <RegFooter className="md:bg-transparent bg-white" />
    </div>
  );
}