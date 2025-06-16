import React from 'react'
import { NavLink } from 'react-router-dom';
import nextIcon from "../assets/greaterthansign.png";

export default function About() {
    return (
        <div>
            <div className=''>
                <div>
                    <h2 className='text-[1.5rem] mt-4 font-[600] pt-2 text-[var(--primary-color)]'>About Fastest</h2>
                    <p className='text-gray-600 text-[.8rem] mb-4'>Find information about Fastest here</p>
                </div>
                <div className='text-[.8rem] px-4 md:px-1 text-gray-600 font-[600]'>
                    <NavLink to='#'
                        className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'>
                        <p>Terms and Conditions</p>
                        <span><img src={nextIcon} alt="open for option" /></span>
                    </NavLink>

                    <NavLink to='#'
                        className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    >
                        <p>Privacy Policy</p>
                        <span><img src={nextIcon} alt="open for option" /></span>
                    </NavLink>

                    <NavLink to='#'
                        className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    >
                        <p>FAQs</p>
                        <span><img src={nextIcon} alt="open for option" /></span>
                    </NavLink>

                    <NavLink to='#'
                        className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    >
                        <p>Contact Us</p>
                        <span><img src={nextIcon} alt="open for option" /></span>
                    </NavLink>
                </div>
            </div>
        </div>
    )
}
