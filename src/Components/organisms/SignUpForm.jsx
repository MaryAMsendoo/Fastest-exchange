import React from 'react';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';

export default function SignUpForm() {
    const [email, setEmail] = React.useState('');
    return (
        <form className='flex flex-col justify-center h-[80vh] items-center gap-4'>
            <div className='flex gap-14 flex-col'>
                <div className='text-center flex flex-col gap-2'>
                    <div>
                        <h2 className='text-[var(--primary-color)] font-[700] text-[1.6rem]'>Sign <span className='text-[var(--secondary-color)]'>Up</span></h2>
                    </div>
                    <div>
                        <button className='font-[500] text-[#515151] text-[.9rem]'>Sign up with google or enter your details</button>
                    </div>
                </div>
                <FormRow
                    labelText="Email"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    inputVariant="underline"
                    labelVariant="default"
                    formVariant="floating"
                    required
                />
            </div>

            <div className='w-md'>
                <Button label='Continue with Email' buttonVariant='primary'/>
            </div>

        </form>
    );
}
