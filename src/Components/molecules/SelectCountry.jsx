import React from "react";
import Label from "../atoms/Label";
import countries from '../Countries';

const SelectCountry = ({ text, labelVariant, htmlFor, value, onChange }) => {
  // Find the selected country object based on the name
  const selectedCountry = countries.find(country => country.name === value) || countries[0];

  return (
    <div>
      <Label text={text} labelVariant={labelVariant} htmlFor={htmlFor} />
      <div
        className="shadow p-[12px] flex items-center w-sm bg-[#F7F7F7]"
      >
        <img
          src={selectedCountry.flag}
          alt={selectedCountry.name}
          style={{ width: "20px", height: "15px", marginRight: "10px" }}
        />
        <select
          id={htmlFor}
          value={value}
          className="text-[.8rem] text-gray-500 flex-grow-1 outline-none bg-[#F7F7F7]"
          onChange={onChange}
        >
          {countries.map((country) => (
            <option key={country.name} value={country.name}>
              {country.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default SelectCountry;