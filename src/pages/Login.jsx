import React, { useState } from 'react';
import bglogo from "../assets/fastestbglogo.png";
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import SignUpTitle from '../Components/atoms/SignUpTitle';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        // Perform login logic here, e.g., API call
        console.log('Email:', email);
        navigate("/settings");
    }

    const h1 = <><span>Trusted</span> <br /> <span className='text-[var(--secondary-color)]'>Financial <br /> Partner</span><span> for the</span> <br /> Workforce</>
    return (
        <div>
            <RegNavbar />
            <div className='grid md:grid-cols-2 pt-10'>
                <div>
                    <SignUpTitle h1={h1}/>
                </div>

                <form className='flex flex-col items-center justify-center px-[8%]'>
                    <div>
                        <div className='text-center pb-4'>
                            <h2 className='text-[var(--primary-color)] text-[1.6rem] font-[700]'>Login</h2>
                            <p className='text-gray-500 text-[.9rem]'>Login with google or enter your details</p>
                        </div>

                        <div>
                            <FormRow inputVariant="underline"
                                formVariant='floating'
                                labelVariant='default'
                                labelText="Email"
                                inputProps={{
                                    type: "email",
                                    placeholder: "",
                                    onchange: (e) => setEmail(e.target.value),
                                }}
                            />

                            <FormRow inputVariant="underline"
                                formVariant='floating'
                                labelVariant='default'
                                labelText="Password"
                                inputProps={{
                                    type: "password",
                                    placeholder: "",
                                    onchange: (e) => setPassword(e.target.value),
                                }}
                            />

                            <Button onClick={handleSubmit} buttonVariant='primary' image={<ArrowUp />} className='mt-5 w-full md:mb- mb-20' />
                        </div>
                    </div>

                </form>
            </div>
            <div>
                <RegFooter className='md:bg-transparent bg-white' />
            </div>
        </div>
    )
}
