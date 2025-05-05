import React from 'react'
import bglogo from "../assets/fastestbglogo.png";
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';
import mailsent from "../assets/mailsent.png";
import Button from '../Components/atoms/Button';
import arrowright from "../assets/arrowright.png";


export default function CheckYourMail() {
    return (
        <div className='relative overflow-y-hidden'>
            <RegNavbar />
            <div className='grid md:grid-cols-2 gap-x-4'>
                <div
                    style={{
                        backgroundImage: `url(${bglogo})`,
                        backgroundSize: '500px', // control the size here
                        backgroundPosition: 'left bottom',
                    }}
                    className="bg-no-repeat h-[87vh] min-h-[300px] bg-[#EAFBFF] mt-1"
                >
                    <div className='flex items-center justify-left min-h-screen md:mt-7 px-20'>
                        <h1 className='font-[700] text-[#002455] text-[2rem]'> <br />Fastest <br />Exchange <br />
                            for  <span className='text-[var(--secondary-color)]'>You </span></h1>
                    </div>
                </div>

                <div className='flex justify-left py-[3%] px-[10%]'>
                    <div>
                        <div className='w-[70px] py-4'>
                            <img src={mailsent} alt="Mail sent" className='w-[70px]' />
                        </div>

                        <div className='text-[#515151] text-[.75rem]'>
                            <h3 className='text-[1.6rem] font-[600] leading-[1.2]'>Check your <br /> <span className='text-[var(--secondary-color)]'>Mailbox</span></h3>
                            <p className='leading-[1.3] pt-2 font-[500]'>We’ve sent you an email with a link to complete your account set-up!</p>

                            <h5 className='text-[var(--primary-color)] pt-6 text-[.8rem] font-[600]'>Didn't get the email?</h5>
                            <p className='text-[.7rem] font-[400] leading-[1.3] pt-2'>If you don't see an email from us within 5 minutes, one of these things could have happened.</p>

                            <ul className='text-[.68rem] font-[400] list-disc ml- flex flex-col gap-2 pt-2 pl-5'>
                                <li>The email might be in your spam folder. (If you use Gmail, please check your Promotions folder as well.)</li>
                                <li>The email address you entered has a typo.</li>
                                <li>You accidentally entered another email address. (Usually happens with auto-complete.)</li>
                                <li>We can't deliver the email to the address. (Usually because of corporate firewalls or filtering.)</li>
                            </ul>

                            <div className='pt-6'>
                            <Button buttonVariant='secondary' label='Resend Mail' image={<img src={arrowright} alt='Resend Mail' />}/>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            <RegFooter />
        </div>
    )
}