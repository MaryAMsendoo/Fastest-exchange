import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Pin from "../Components/molecules/Pin";
import Button from "../Components/atoms/Button";
import ArrowUp from "../Components/atoms/ArrowUp";
import Loader from "../Components/atoms/Loader";
import { useUser } from "../Components/auth/UserContext";
import usePost from "../hooks/usePost";
import { toastError, toastSuccess } from "../services/toastService";

const CreatePinPage = () => {
  const { user, setUser, isAuthenticated } = useUser();
  const location = useLocation();
  const navigate = useNavigate();

  const [step, setStep] = useState("create");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pinKey, setPinKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const emailFromQuery = searchParams.get("email");

  const derivedEmail = emailFromQuery || user?.email || user?.user?.email || "";

  const { mutate, loading: hookLoading } = usePost("/auth/create-pin");
  const loading = isSubmitting || hookLoading;

  useEffect(() => {
    return () => {
      setError("");
      setSuccess("");
    };
  }, []);

  const handlePinChange = (value) => {
    if (step === "create") {
      setPin(value);
    } else {
      setConfirmPin(value);
    }

    if (error) setError("");
  };

  const updateUserContextWithPin = (responseUser, pinValue) => {
    setUser((prev) => {
      const previous = prev || {};
      const nested = previous.user && typeof previous.user === "object" ? previous.user : null;
      const responsePayload = responseUser && typeof responseUser === "object" ? responseUser : {};

      const nextState = {
        ...previous,
        has_pin: true,
        is_pin_set: true,
        pin: responsePayload.pin || pinValue,
      };

      if (nested || Object.keys(responsePayload).length > 0) {
        nextState.user = {
          ...(nested || {}),
          ...responsePayload,
          has_pin: true,
          is_pin_set: true,
          pin: responsePayload.pin || pinValue,
        };
      }

      return nextState;
    });
  };

  const handleContinue = async () => {
    setIsSubmitting(true);

    if (step === "create") {
      if (pin.length !== 4) {
        setError("PIN must be exactly 4 digits");
        setIsSubmitting(false);
        return;
      }

      setStep("confirm");
      setConfirmPin("");
      setPinKey((prev) => prev + 1);
      setIsSubmitting(false);
      return;
    }

    if (confirmPin.length !== 4) {
      setError("PIN must be exactly 4 digits");
      setIsSubmitting(false);
      return;
    }

    if (pin !== confirmPin) {
      setError("PINs do not match. Please try again.");
      setConfirmPin("");
      setPinKey((prev) => prev + 1);
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        pin,
        pin_confirm: confirmPin,
      };

      const response = await mutate(payload);

      updateUserContextWithPin(response?.user, pin);

      toastSuccess(response?.message || "PIN successfully created!");
      setSuccess("PIN successfully created! You'll be redirected shortly.");

      const redirectTarget =
        location.state?.redirectTo ||
        location.state?.from ||
        (isAuthenticated ? "/dashboard" : "/login");

      setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 2000);
    } catch (err) {
      console.error("PIN creation error:", err);

      let errorMsg = "Something went wrong";

      if (err.response?.data) {
        const errorData = err.response.data;

        if (errorData.pin) {
          errorMsg = Array.isArray(errorData.pin) ? errorData.pin[0] : errorData.pin;
        } else if (errorData.pin_confirm) {
          errorMsg = Array.isArray(errorData.pin_confirm) ? errorData.pin_confirm[0] : errorData.pin_confirm;
        } else if (errorData.non_field_errors) {
          errorMsg = Array.isArray(errorData.non_field_errors)
            ? errorData.non_field_errors[0]
            : errorData.non_field_errors;
        } else if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (errorData.message) {
          errorMsg = errorData.message;
        }
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg || "Something went wrong. Try again.");
      toastError(errorMsg || "Something went wrong. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      {loading && <Loader />}

      <div className="w-full max-w-lg bg-white shadow-xl rounded-3xl p-8 md:p-10 relative">
        <div className="mb-8">
          <h1 className="text-[2rem] font-[700] text-[var(--primary-color)] mb-2">
            {step === "create" ? "Create PIN" : "Confirm PIN"}
          </h1>
          <p className="text-[#555D68] text-[1rem]">
            Set a secure 4-digit code to authorise sensitive actions on your account.
          </p>
          {derivedEmail && (
            <p className="text-sm text-[var(--secondary-color)] mt-2">{derivedEmail}</p>
          )}
        </div>

        <Pin
          key={`${step}-${pinKey}`}
          length={4}
          value={step === "create" ? pin : confirmPin}
          onChange={handlePinChange}
          disabled={loading}
        />

        {(error || success) && (
          <div className="mt-5 space-y-2 text-sm">
            {error && <p className="text-red-500">{error}</p>}
            {success && <p className="text-green-600">{success}</p>}
          </div>
        )}

        <div className="mt-10 w-full md:w-[200px]">
          <Button
            label={loading ? <Loader /> : step === "create" ? "Continue" : "Save PIN"}
            buttonVariant="primary"
            onClick={handleContinue}
            disabled={loading || (step === "create" ? pin.length !== 4 : confirmPin.length !== 4)}
            image={!loading && <ArrowUp />}
            type="button"
          />
        </div>
      </div>
    </div>
  );
};

export default CreatePinPage;
