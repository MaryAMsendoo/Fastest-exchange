import React, { useState } from 'react'
import mailsent from "../../assets/mailsent.png";
import arrowright from "../../assets/arrowright.png";
import SignUpTitle from '../atoms/SignUpTitle';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import Button from '../atoms/Button';
import usePost from '../../hooks/usePost';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';


export default function CheckYourMail() {

    const [message, setMessage] = React.useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();
  
  // Get email from location state first, then fallback to localStorage
  const location = useLocation();
  const emailFromState = location.state?.email;
  const emailFromStorage = localStorage.getItem('signup_email');
  const email = emailFromState || emailFromStorage;

  const { mutate } = usePost("/auth/resend-mail");

  const handleResendMail = async () => {
    if (!email) {
      toast.error("Email not found. Please sign up again.");
      setTimeout(() => navigate('/signup'), 3000);
      return;
    }

    try {
      const response = await mutate({ email });
      toast.success("Verification email sent successfully!");
      setErr('');
    } catch (error) {
      console.error("Error resending mail:", error);
      setErr("Failed to resend mail. Please try again later.");
      setMessage('');
    }
  };

    const h1 = <><span>Fastest <br /> Exchange</span> <br /> <span className='text-[var(--secondary-color)]'>for</span>you</>
    return (
        <div className='relative pt-17'>
            <RegNavbar />
            <div className='grid md:grid-cols-2 gap-x-4'>
               <div className='md:block hidden'>
                 <SignUpTitle h1={h1} />

               </div>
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

                            <div className='pt-6 md:pb-4 pb-10 w-[50%]'>
                                <Button onClick={handleResendMail} buttonVariant='secondary' label='Resend Mail' className='w-sm' image={<img src={arrowright} alt='Resend Mail' />} />
                            </div>

                            {message && <p className='text-green-600'>{message}</p>}
                            {err && <p className='text-red-600'>{err}</p>}
                        </div>
                    </div>
                </div>

            </div>
            <RegFooter />
        </div>
    )
}