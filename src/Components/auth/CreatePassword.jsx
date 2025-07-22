import React, { useState } from 'react';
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

export default function CreatePassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errMessage, setErrMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const navigate = useNavigate();
    const { setUser } = useUser();
    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token');
    const email = queryParams.get('email');

    const { mutate, loading, error } = usePost('/auth/create-password');


    const handleSubmit = async () => {
        const symbolRegex = /[!@#$%^&*(),.?":{}|<>]/;
        const numberRegex = /[0-9]/;
        const letterRegex = /[a-zA-Z]/;

        if (!password || !confirmPassword) {
            setErrMessage("Both fields are required.");
            return;
        }

        if (password !== confirmPassword) {
            setErrMessage("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setErrMessage("Password must be at least 6 characters.");
            return;
        }

        if (!symbolRegex.test(password) || !numberRegex.test(password) || !letterRegex.test(password)) {
            setErrMessage("Password must include at least one letter, one number, and one symbol.");
            return;
        }

        setErrMessage(""); // Clear previous errors

        try {
            const response = await mutate({
                token,
                email,
                password,
                password_confirm: confirmPassword,
            });


            //  Show success message
            setSuccessMessage(" Password set successfully!");

            // Wait 2 seconds, then navigate
            setTimeout(() => {
                navigate('/complete-signup');
            }, 3000); // 3 seconds

        } catch (err) {
            const message = err.message || "Something went wrong";
            setErrMessage(message);
        }

    };



    // the left side heading
    const h1 = <><span>Fastest <br /> Exchange</span> <br /> <span className='text-[var(--secondary-color)]'>for </span>you</>




    return (
        <div className='relative pt-17'>

            <RegNavbar />
            <div className='grid md:grid-cols-2 gap-x-4'>
                {/* the left side heading component */}
                <SignUpTitle h1={h1} />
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
                            <p className='leading-[1.3] pt-2 font-[500] text-[.75rem] text-[#515151]'>
                                We’ve sent you an email with a link to complete your account set-up!
                            </p>
                        </div>
                        <form onSubmit={(e) => e.preventDefault()}>
                            <div className='pt-4 flex gap-6 flex-col pb-6'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="Input Password"
                                    inputProps={{
                                        type: "password",
                                        value: password,
                                        onChange: (e) => setPassword(e.target.value)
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
                                        onChange: (e) => setConfirmPassword(e.target.value)
                                    }}
                                />
                                {errMessage && <p className='text-[.7rem] text-[#DC2626]'>{errMessage}</p>}
                                {successMessage && <p className='text-[.7rem] text-green-600'>{successMessage}</p>}
                               <div className='md:w-[180px] w-full mb-8'>
                                 <Button
                                    label='Continue'
                                    buttonVariant='secondary'
                                    image={<img src={arrowright2} alt='Continue' />}
                                    onClick={handleSubmit}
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
