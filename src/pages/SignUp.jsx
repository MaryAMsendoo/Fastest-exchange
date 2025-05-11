import React from 'react';
import SignUpForm from '../Components/organisms/SignUpForm';
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';
import SignUpTitle from '../Components/atoms/SignUpTitle';

export default function SignUp() {
    const h1 = <><span>Trusted</span> <br /> <span className='text-[var(--secondary-color)]'>Financial <br /> Partner</span><span> for the</span> <br /> Workforce</>
    return (
        <div className='relative pt-17 '>
            <RegNavbar />
            <div className='grid md:grid-cols-2 gap-x-4'>
                {/* the left side of the screen */}
                <SignUpTitle h1={h1} />

                {/* the right side of the screen */}
                <div className='flex items-center px-[10%] justify-center'>
                    <SignUpForm />
                </div>
            </div>
            <RegFooter />
        </div>
    );
}
