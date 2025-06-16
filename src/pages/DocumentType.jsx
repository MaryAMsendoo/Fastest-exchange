import React from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';
import optionSign from "../assets/greaterthansign.png"

export default function DocumentType() {
    const [searchParams] = useSearchParams();
    const country = searchParams.get('country');

    // Define document types for each country
    const documentTypes = {
        nigeria: [
            { type: "Voter ID", value: 'voter-id' },
            { type: 'International Passport', value: 'passport' },
            { type: "Driver's License", value: 'drivers-license' },
            { type: "National ID", value: 'national-id' },
        ],
        uganda: [
            { type: 'National ID', value: 'national-id' },
            { type: "Driver's License", value: 'drivers-license' },
            { type: 'Passport', value: 'passport' }
        ],
        cameroon: [
            { type: 'National Identity Card', value: 'national-id' },
            { type: 'Passport', value: 'passport' },
            { type: "Driver's License", value: 'drivers-license' }
        ]
    };

    const currentDocuments = documentTypes[country] || [];
    const countryName = country ? country.charAt(0).toUpperCase() + country.slice(1) : 'Unknown';

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>ID Verification - {countryName}</h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>Select Document Type</p>

            <div className='text-[.7rem] font-[500] text-gray-700'>
                {currentDocuments.map((doc, index) => (
                    <NavLink 
                        key={index}
                        to='voter-id'
                        className='block'
                    >
                        <div className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer hover:bg-[#f9f9f9]'>
                            <span className='text-[.656rem] font-[600]'>{doc.type}</span>
                            <div className='pt-2'>
                                <img src={optionSign} alt="option" />
                            </div>
                        </div>
                    </NavLink>
                ))}
            </div>
        </div>
    );
}