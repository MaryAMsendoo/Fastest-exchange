import React, { useEffect, useState } from 'react';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import SignUpTitle from '../atoms/SignUpTitle';
import mockUser from '../MockUser';
import { useUser } from './UserContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    
    // Get login function and authentication state from context
    const { login, isAuthenticated } = useUser();
    
    // If already authenticated, redirect to dashboard
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Reset error state
        setError('');
        
        // Basic validation
        if (!email || !password) {
            setError('Email and password are required');
            return;
        }
        
        // Use the login function from context
        const loginSuccessful = login(email, password);
        
        if (loginSuccessful) {
            // Navigate is handled by the useEffect above
            console.log('Login successful!');
        } else {
            setError('Invalid email or password');
        }
    }
    const h1 = <><span>Trusted</span> <br /> <span className='text-[var(--secondary-color)]'>Financial <br /> Partner</span><span> for the</span> <br /> Workforce</>
    
    return (
        <div className='relative pt-10'>
            <RegNavbar />
            <div className='grid md:grid-cols-2'>
                {/* the left side heading component */}
                <div>
                    <SignUpTitle h1={h1}/>
                </div>

                <form onSubmit={handleSubmit} className='flex h-[80vh] flex-col mb-6 mt-8 items-center justify-center px-[8%]'>
                    <div className="w-full max-w-md">
                        <div className='text-center pb-4'>
                            <h2 className='text-[var(--primary-color)] text-[1.6rem] font-[700]'>Login</h2>
                            <p className='text-gray-500 text-[.9rem]'>Login with google or enter your details</p>
                        </div>

                        <div>
                            <FormRow 
                                inputVariant="underline"
                                formVariant='floating'
                                labelVariant='default'
                                labelText="Email"
                                inputProps={{
                                    type: "email",
                                    placeholder: "",
                                    value: email,
                                    onChange: (e) => setEmail(e.target.value),
                                }}
                            />

                            <FormRow 
                                inputVariant="underline"
                                formVariant='floating'
                                labelVariant='default'
                                labelText="Password"
                                className='pl-12'
                                inputProps={{
                                    type: "password",
                                    placeholder: "",
                                    value: password,
                                    onChange: (e) => setPassword(e.target.value),
                                }}
                            />
                            
                            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

                            <div className="text-right mt-2 mb-4">
                                <a href="#" className="text-[var(--secondary-color)] text-sm">Forgot Password?</a>
                            </div>

                            <Button 
                                type="submit" 
                                buttonVariant='primary' 
                                image={<ArrowUp />} 
                                className='mt-5 w-full md:mb-4' 
                            />
                        </div>
                    </div>
                </form>
            </div>
            <RegFooter className='md:bg-transparent bg-white' />
        </div>
    );
}