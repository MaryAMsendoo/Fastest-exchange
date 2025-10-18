import React, { useState } from 'react';
import enlogo from "../../assets/svg/en.svg";
import dropdownSign from "../../assets/dropdownSign.png";

const languages = [
    { code: 'EN', name: 'English', flag: enlogo },
    // { code: 'FR', name: 'Français', flag: '/flags/fr.png' },
    // { code: 'DE', name: 'Deutsch', flag: '/flags/de.png' },
];

export default function LanguageDropdown() {
    const [selected, setSelected] = useState(languages[0]);
    const [open, setOpen] = useState(false);

    const toggleDropdown = () => setOpen(!open);

    const selectLanguage = (lang) => {
        setSelected(lang);
        setOpen(false);
    };

    return (
        <div className="relative inline-block text-left">
            <button
                onClick={toggleDropdown}
                className="flex items-center gap-1 px-4 py-2 text-[1.1rem"
            >
                <img src={selected.flag} alt={selected.code} className="w-[14px] h-[14px]" />
                <span className='font-[700] text-[.8rem]'>{selected.code}</span>
                {/* <img src={dropdownSign} alt="Drop down" className='w-[23px] cursor-pointer'/> */}
            </button>

            {/* {open && (
                <ul className="absolute z-10 mt-2 bg-white border rounded shadow w-40">
                    {languages.map((lang) => (
                        <li
                            key={lang.code}
                            onClick={() => selectLanguage(lang)}
                            className="flex items-center py-2 hover:bg-gray-100 cursor-pointer"
                        >
                                <img src={lang.flag} alt={lang.code} className="w-[14px] h-[14px]" />
                            {lang.name}
                        </li>
                    ))}
                </ul>
            )} */}
        </div>
    );
}
