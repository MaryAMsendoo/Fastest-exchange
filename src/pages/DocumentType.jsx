import React from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';
import optionSign from "../assets/greaterthansign.png"

export default function DocumentType() {
    const [searchParams] = useSearchParams();
    const rawCountryParam = searchParams.get('country');

    // Define document types for each country with API mapping
    const documentTypes = {
        nigeria: [
            // { type: "Voter ID", value: 'voter-id', apiType: 'PVC' },
            { type: 'International Passport', value: 'passport', apiType: 'PASSPORT' },
            { type: "NIN", value: 'national-id', apiType: 'NIN' },
            { type: "BVN (Bank Verification Number)", value: 'bvn', apiType: 'BVN' },
        ],
        uganda: [
            { type: 'National ID', value: 'national-id', apiType: 'NIN' },
            // { type: "Driver's License", value: 'drivers-license', apiType: 'DL' },
            // { type: 'Passport', value: 'passport', apiType: 'PASSPORT' }
        ],
        cameroon: [
            { type: 'National Identity Card', value: 'national-id', apiType: 'NIN' },
            // { type: 'Passport', value: 'passport', apiType: 'PASSPORT' },
            // { type: "Driver's License", value: 'drivers-license', apiType: 'DL' }
        ]
    };

    // Normalize incoming `country` query param: accept either slug ('nigeria') or ISO code ('NG')
    const COUNTRY_CODE_TO_SLUG = { NG: 'nigeria', UG: 'uganda', CM: 'cameroon' };
    const raw = rawCountryParam ? String(rawCountryParam) : '';
    let country = raw ? raw.toLowerCase() : '';
    if (raw && raw.length === 2) {
        country = COUNTRY_CODE_TO_SLUG[raw.toUpperCase()] || country;
    }

    const currentDocuments = documentTypes[country] || [];
    const countryName = country ? country.charAt(0).toUpperCase() + country.slice(1) : 'Unknown';

    // Get country code for API; accepts slug or ISO code
    const getCountryCode = (countryOrCode) => {
        const mapping = { nigeria: 'NG', uganda: 'UG', cameroon: 'CM', ng: 'NG', ug: 'UG', cm: 'CM' };
        if (!countryOrCode) return 'NG';
        return mapping[String(countryOrCode).toLowerCase()] || 'NG';
    };

    const countryCode = getCountryCode(country);

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] pt-6 md:text-[1.5rem] text-[1.3rem] font-[700]'>ID Verification - {countryName}</h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>Select Document Type</p>

            <div className='text-[.1rem] font-[500] text-gray-700'>
                {currentDocuments.map((doc, index) => (
                    <NavLink 
                        key={index}
                        to={`${doc.value}?country=${country}&countryCode=${countryCode}&apiDocType=${doc.apiType}`}
                        className='block'
                    >
                        <div className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer hover:bg-[#f9f9f9]'>
                            <span className='text-[.9rem] font-[600]'>{doc.type}</span>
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