import React from 'react'
import bglogo from "../assets/fastestbglogo.png";
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';
import mailsent from "../assets/mailsent.png";
import Button from '../Components/atoms/Button';
import arrowright from "../assets/arrowright.png";
import SignUpTitle from '../Components/atoms/SignUpTitle';
import { useNavigate } from 'react-router-dom';


export default function CheckYourMail() {
    const navigate = useNavigate();
    const handleSubmit = () => {
        navigate("/create-password")
    }
    const h1 = <><span>Fastest <br /> Exchange</span> <br /> <span className='text-[var(--secondary-color)]'>for</span>you</>
    return (
        <div className='relative pt-17'>
            <RegNavbar />
            <div className='grid md:grid-cols-2 gap-x-4'>
                <SignUpTitle h1={h1} />

                <div className='flex justify-left py-[10%] md:py-[3.5%] px-[10%]'>
                    <div>
                        <div className='w-[70px] py-4'>
                            <img src={mailsent} alt="Mail sent" className='w-[70px]' />
                        </div>

                        <div className='text-[#515151] md:text-[.75rem] text-[1rem]'>
                            <h3 className='text-[1.7rem] font-[600] leading-[1.3]'>Check your <br /> <span className='text-[var(--secondary-color)]'>Mailbox</span></h3>
                            <p className='leading-[1.3] pt-2 font-[500]'>We’ve sent you an email with a link to complete your account set-up!</p>

                            <h5 className='text-[var(--primary-color)] pt-8 md:text-[.8rem] text-[.9rem] font-[700]'>Didn't get the email?</h5>
                            <p className='md:text-[.7rem] text-[.9rem] font-[500] leading-[1.4] pt-2'>If you don't see an email from us within 5 minutes, one of these things could have happened.</p>

                            <ul className='md:text-[.68rem] text-[1rem] font-[500] list-disc ml- flex flex-col gap-3 pt-2 pl-5'>
                                <li>The email might be in your spam folder. (If you use Gmail, please check your Promotions folder as well.)</li>
                                <li>The email address you entered has a typo.</li>
                                <li>You accidentally entered another email address. (Usually happens with auto-complete.)</li>
                                <li>We can't deliver the email to the address. (Usually because of corporate firewalls or filtering.)</li>
                            </ul>

                            <div className='pt-6 pb-4 w-[50%]'>
                            <Button buttonVariant='secondary' label='Resend Mail' className='w-sm' onClick={handleSubmit} image={<img src={arrowright} alt='Resend Mail' />}/>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            <RegFooter />
        </div>
    )
}