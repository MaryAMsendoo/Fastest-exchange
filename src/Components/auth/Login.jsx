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
import { useToast } from "../../context/ToastContext";
import Loading from "../atoms/Loading";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { login, fetchUser } = useUser();
  const { mutate, loading: hookLoading } = usePost("/auth/login");
  const { addToast } = useToast();

  // Combined loading state
  const loading = isSubmitting || hookLoading;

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
      console.log("Login result:", result);

      if (result.access) {
        // Store the access token first
        TokenManager.setAccessToken(result.access);
        TokenManager.setUserEmail(email);

        try {
          // fetch user using email
          const userData = await fetchUser(email);
          console.log("Fetched user data:", userData);

          if (userData) {
            login(userData);
            setPassword("");
            // toast.success(result.message || "Login successful!");

            addToast({
              type: "success",
              title: "Success!",
              subTitle: result.message || "Login successful!",
               position: 'top-right',
            });


            setTimeout(() => {
              setSuccess("");
              navigate("/dashboard");
            }, 2000);
          } else {
            // If fetchUser returns null/undefined but doesn't throw
            toast.error("Unable to retrieve user data. Please try again.");
            TokenManager.removeToken(); // Clear the token since user fetch failed
          }
        } catch (fetchError) {
          console.error("Failed to fetch user data:", fetchError);
          toast.error("Unable to retrieve user data. Please try again.");
          TokenManager.removeToken(); // Clear the token since user fetch failed
        }
      } else {
        // toast.error("Login failed: missing access token.");
        addToast({
          type: "error",
          title: "Error!",
          subTitle: result.message || "Login successful!",
           position: 'bottom-right',
        });

      }
    } catch (err) {
      console.error("Login error:", err);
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

            {localError && (
              <p className="text-red-500 text-sm mt-2">{localError}</p>
            )}
            {success && (
              <p className="text-green-600 text-sm mt-2">{success}</p>
            )}

            <div className="text-right mt-2 mb-4">
              <NavLink
                to="/forgot-password"
                className="text-[var(--secondary-color)] text-[1rem]"
              >
                Forgot Password?
              </NavLink>
            </div>

            <Button
              type="submit"
              buttonVariant="primary"
              label={loading ? "Logging in..." : "Login"}
              image={!loading && <ArrowUp />}
              className="mt-5 w-full md:mb-4"
              disabled={loading}
            />

            <p className='text-[1.1rem] mt-3'>
              Don't have account? <NavLink to='/' className='text-[var(--secondary-color)]'>Sign Up</NavLink>
            </p>
          </div>
        </form>
      </div>
      <RegFooter className="md:bg-transparent bg-white" />
    </div>
  );
}