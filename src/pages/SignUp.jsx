import React from 'react'
import SignUpForm from '../Components/organisms/SignUpForm'
import bglogo from "../assets/fastestbglogo.png";
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';

export default function SignUp() {
    return (
        <div className='relative overflow-y-hidden'>
            <RegNavbar />
            <div className='grid md:grid-cols-2'>
                <div
                    style={{
                        backgroundImage: `url(${bglogo})`,
                        backgroundSize: '500px', // control the size here
                        backgroundPosition: 'left bottom',
                    }}
                    className="bg-no-repeat h-[87vh] min-h-[300px] bg-[#EAFBFF] mt-1"
                >
                    <div className='flex items-center justify-left min-h-screen md:mt-7 px-20'>
                        <h1 className='font-[700] text-[#515151] text-[2rem]'>Trusted <span className='text-[var(--secondary-color)]'> <br />Financial <br /> Partner</span> for the <br /> Workforce</h1>
                    </div>
                </div>

                <div className='flex items-center justify-center'>
                    <SignUpForm />
                </div>
            </div>
            <RegFooter />
        </div>
    )
}