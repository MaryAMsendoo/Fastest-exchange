import React, { useState, useEffect } from 'react';
import createpassword from "../../assets/createpassword.png";
import { useLocation, useNavigate } from 'react-router-dom';
import RegNavbar from '../organisms/RegNavbar';
import SignUpTitle from '../atoms/SignUpTitle';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import RegFooter from '../organisms/RegFooter';
import arrowright2 from "../../assets/arrowright2.png";
import { useUser } from '../auth/UserContext';
import usePost from '../../hooks/usePost';
import Loading from '../atoms/Loading';
import { toastError, toastSuccess } from '../../services/toastService';

export default function CreatePassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errMessage, setErrMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isTokenValid, setIsTokenValid] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { setUser } = useUser();
    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token');
    const email = queryParams.get('email');

    const { mutate, loading: hookLoading, error } = usePost('/auth/create-password');

    // Combined loading state
    const loading = isSubmitting || hookLoading;

    // Validate token and email on component mount
    useEffect(() => {
        if (!token || !email) {
            toastError("Invalid or missing verification link. Please check your email.");
            setIsTokenValid(false);

            // Redirect to signup after 3 seconds if token is missing
            const timer = setTimeout(() => {
                navigate('/');
            }, 3000);

            return () => clearTimeout(timer);
        } else {
            setIsTokenValid(true);
            setErrMessage("");
        }
    }, [token, email, navigate]);

    // Clear error messages when component unmounts
    useEffect(() => {
        return () => {
            setErrMessage("");
            setSuccessMessage("");
        };
    }, []);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        const symbolRegex = /[!@#$%^&*(),.?":{}|<>]/;
        const numberRegex = /[0-9]/;
        const letterRegex = /[a-zA-Z]/;

        // Clear previous messages
        setErrMessage("");
        setSuccessMessage("");
        setIsSubmitting(true);

        if (!password || !confirmPassword) {
            setErrMessage("Both fields are required.");
            setIsSubmitting(false);
            return;
        }

        if (password !== confirmPassword) {
            setErrMessage("Passwords do not match.");
            setIsSubmitting(false);
            return;
        }

        if (password.length < 6) {
            setErrMessage("Password must be at least 6 characters.");
            setIsSubmitting(false);
            return;
        }

        if (!symbolRegex.test(password) || !numberRegex.test(password) || !letterRegex.test(password)) {
            setErrMessage("Password must include at least one letter, one number, and one symbol.");
            setIsSubmitting(false);
            return;
        }

        if (!token || !email) {
            setErrMessage("Invalid verification link. Please request a new one.");
            setIsSubmitting(false);
            return;
        }

        try {
            const response = await mutate({
                token: token,
                email: email,
                password: password,
                confirm_password: confirmPassword
            });

            console.log('API Response:', response);

            if (response.message) {
                setSuccessMessage(response.message);
            } else {
                toastSuccess('Password set successfully!');
            }

            // Update user context
            setUser({
                email: email,
                isPasswordSet: true,
                ...response.user
            });

            // NAVIGATE WITH TOKEN
            setTimeout(() => {
                navigate(`/complete-signup?token=${token}&email=${encodeURIComponent(email)}`);
            }, 2000);

        } catch (err) {
            let errorMsg = "Something went wrong. Please try again.";

            if (err.response?.data) {
                const errorData = err.response.data;

                if (errorData.password) {
                    errorMsg = Array.isArray(errorData.password)
                        ? errorData.password[0]
                        : errorData.password;
                } else if (errorData.confirm_password) {
                    errorMsg = Array.isArray(errorData.confirm_password)
                        ? errorData.confirm_password[0]
                        : errorData.confirm_password;
                } else if (errorData.token) {
                    errorMsg = Array.isArray(errorData.token)
                        ? errorData.token[0]
                        : errorData.token;
                } else if (errorData.non_field_errors) {
                    errorMsg = Array.isArray(errorData.non_field_errors)
                        ? errorData.non_field_errors[0]
                        : errorData.non_field_errors;
                } else if (errorData.detail) {
                    errorMsg = errorData.detail;
                } else if (errorData.error) {
                    errorMsg = errorData.error;
                } else if (errorData.message) {
                    errorMsg = errorData.message;
                } else if (typeof errorData === 'string') {
                    errorMsg = errorData;
                }
            } else if (err.message) {
                errorMsg = err.message;
            }

            toastError(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const h1 = (
        <>
            <span>Fastest <br /> Exchange</span>
            <br />
            <span className='text-[var(--secondary-color)]'>for </span>you
        </>
    );

    return (
        <div className='relative pt-17'>
            <RegNavbar />
            
            {/* Loading overlay */}
            {loading && <Loading />}
            
            <div className='grid md:grid-cols-2 gap-x-4'>
                <div className='md:block hidden'>
                    <SignUpTitle h1={h1} />
                </div>
                <div className='flex justify-left flex-col gap-2 py-[10%] md:py-[4%] px-[10%]'>
                    <div>
                        <div className='w-[90px]'>
                            <img src={createpassword} alt="create password" />
                        </div>
                        <div className='pt-5 leading-[1]'>
                            <h3 className='text-[1.7rem] font-[600] leading-[1.2]'>
                                Create <br />
                                <span className='text-[var(--secondary-color)]'>Password</span>
                            </h3>
                            <p className='leading-[1.3] pt-2 font-[500] text-[1rem] text-[#515151]'>
                                We've sent you an email with a link to complete your account set-up!
                            </p>
                            {token && email && isTokenValid && (
                                <p className='text-[.8rem] text-green-600 mt-2'>
                                    Email Verified ✓
                                </p>
                            )}
                            {!isTokenValid && (
                                <p className='text-[.6rem] text-red-600 mt-2'>
                                    Invalid verification link
                                </p>
                            )}
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className='pt-4 flex gap-6 flex-col pb-6'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="Input Password"
                                    inputProps={{
                                        type: "password",
                                        value: password,
                                        onChange: (e) => setPassword(e.target.value),
                                        required: true,
                                        disabled: loading || !isTokenValid,
                                        placeholder: "Enter your password"
                                    }}
                                />
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="Re-enter Password"
                                    inputProps={{
                                        type: "password",
                                        value: confirmPassword,
                                        onChange: (e) => setConfirmPassword(e.target.value),
                                        required: true,
                                        disabled: loading || !isTokenValid,
                                        placeholder: "Confirm your password"
                                    }}
                                />

                                {errMessage && <p className='text-[.7rem] text-[#DC2626]'>{errMessage}</p>}
                                {successMessage && <p className='text-[.7rem] text-green-600'>{successMessage}</p>}

                                <div className='md:w-[180px] w-full mb-8'>
                                    <Button
                                        label={loading ? <Loading /> : 'Continue'}
                                        buttonVariant='secondary'
                                        image={!loading ? <img src={arrowright2} alt='Continue' /> : null}
                                        onClick={handleSubmit}
                                        disabled={loading || !isTokenValid || !token || !email}
                                        type="submit"
                                    />
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <RegFooter />
        </div>
    );
}