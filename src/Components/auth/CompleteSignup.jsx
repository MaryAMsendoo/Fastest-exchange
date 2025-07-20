import React, { useEffect, useState } from 'react';
import bglogo from '../../assets/bgvectortrees.png';
import FormRow from '../molecules/FormRow';
import caution from "../../assets/caution.png";
import ArrowUp from '../atoms/ArrowUp';
import RegFooter from '../organisms/RegFooter';
import RegNavbar from '../organisms/RegNavbar';
import { useNavigate } from 'react-router-dom';
import SelectCountry from '../molecules/SelectCountry';
import PhoneInput from '../molecules/PhoneInput';
import countries from "../Countries";
import Button from '../atoms/Button';
import mockUser from '../MockUser';
import { useUser } from './UserContext';
import usePost from '../../hooks/usePost';

export default function CompleteSignup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    lastName: '',
    firstName: '',
    email: '',
    phone: '',
    country: 'Nigeria',
    dob: '',
    address1: '',
    address2: '',
    area: '',
    city: '',
    occupation: '',
    postalCode: '',
  });

  const [errors, setErrors] = useState({});
  const [selectedCountry, setSelectedCountry] = useState('Nigeria');
  const { setUser } = useUser();
  const [successMessage, setSuccessMessage] = useState('');
  const { mutate, loading, error } = usePost('/auth/complete-signup');



  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleSelectCountry = (event) => {
    const value = event.target.value;
    setSelectedCountry(value);
    setFormData(prev => ({ ...prev, country: value }));
    setErrors(prev => ({ ...prev, country: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validation
    if (!formData.lastName.trim()) newErrors.lastName = 'Last Name is required';
    if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!/^\+?[0-9\s\-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone format';
    }
    if (!formData.country.trim()) newErrors.country = 'Country is required';
    if (!formData.dob.trim()) newErrors.dob = 'Date of Birth is required';
    if (!formData.address1.trim()) newErrors.address1 = 'Residential Address is required';
    if (!formData.area.trim()) newErrors.area = 'Area is required';
    if (!formData.city.trim()) newErrors.city = 'Town/City is required';
    if (!formData.occupation.trim()) newErrors.occupation = 'Occupation is required';
    if (!formData.postalCode.trim()) newErrors.postalCode = 'Postal Code is required';

    setErrors(newErrors);

    // If any validation failed, stop here
    if (Object.keys(newErrors).length > 0) return;

    // Format payload for backend
    const payload = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      phone_number: formData.phone,
      date_of_birth: formData.dob,
      country: formData.country,
      residential_area_1: formData.address1,
      residential_area_2: formData.address2,
      area: formData.area,
      town_city: formData.city,
      occupation: formData.occupation,
      postal_code: formData.postalCode,
    };

    try {
      const response = await mutate(payload, {
        headers: {
          Authorization: undefined, // Remove token
        },
      });

      setSuccessMessage("Signup completed successfully!");

      // Save to localStorage and context
      localStorage.setItem('signupData', JSON.stringify(formData));
      setUser(formData);

      // Wait 2 seconds then redirect
      setTimeout(() => {
        navigate("/create-pin");
      }, 2000);
    } catch (err) {
      console.error(err.message);
      setErrors({ general: err.message || "Something went wrong" });
    }
  };


  return (
    <div className='relative pt-17'>
      <RegNavbar />
      <div style={{ backgroundImage: `url(${bglogo})` }} className="bg-cover bg-center bg-no-repeat leading-[1.5]">
        <div className="max-h-[10%] px-[8%] py-[2%]">
          <h1 className='text-[2rem] text-[#002455] font-[700]'>Complete your <span className='text-[#D71E7E]'>Sign-Up</span></h1>
          <p className='text-[.9rem] text-[#555D68] font-[400]'>Enter your personal details to complete your Sign-up process</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className='pl-[8%] px-[8%] pb-20 md:py-[2%] py-[5%]'>
          <div className='flex flex-col gap-3'>

            {/* Name fields */}
            <div className='flex flex-col md:flex-row gap-8'>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Last Name"
                  inputProps={{
                    type: "text",
                    placeholder: "e.g. Doe",
                    value: formData.lastName,
                    onChange: (e) => handleChange('lastName', e.target.value)
                  }}
                />
                {errors.lastName && <span className="text-red-500 text-sm">{errors.lastName}</span>}
              </div>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="First Name"
                  inputProps={{
                    type: "text",
                    placeholder: "e.g. John",
                    value: formData.firstName,
                    onChange: (e) => handleChange('firstName', e.target.value)
                  }}
                />
                {errors.firstName && <span className="text-red-500 text-sm">{errors.firstName}</span>}
              </div>
            </div>

            {/* Email & Phone */}
            <div className='flex flex-col md:flex-row gap-8'>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Email"
                  inputProps={{
                    type: "email",
                    placeholder: "yourname@mail.com",
                    value: formData.email,
                    onChange: (e) => handleChange('email', e.target.value)
                  }}
                />
                {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
              </div>
              <div className='w-sm'>
                <PhoneInput value={formData.phone} onChange={(value) => handleChange('phone', value)} />
                {errors.phone && <span className="text-red-500 text-sm">{errors.phone}</span>}
              </div>
            </div>

            {/* Country & DOB */}
            <div className='flex flex-col md:flex-row gap-8'>
              <div className='w-sm'>
                <SelectCountry
                  text='Country'
                  labelVariant='default'
                  htmlFor='countries'
                  value={selectedCountry}
                  onChange={handleSelectCountry}
                />
                {errors.country && <span className="text-red-500 text-sm">{errors.country}</span>}
              </div>
              <div className='text-[.8rem] text-gray-500 w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Date of Birth"
                  inputProps={{
                    type: "date",
                    value: formData.dob,
                    onChange: (e) => handleChange('dob', e.target.value),
                    max: new Date().toISOString().split("T")[0], // <-- Prevent future dates
                  }}
                />
                {errors.dob && <span className="text-red-500 text-sm">{errors.dob}</span>}
              </div>
            </div>

            {/* Address 1 & Area */}
            <div className='flex flex-col md:flex-row gap-8'>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Residential Address"
                  inputProps={{
                    type: "text",
                    placeholder: "Address Line 1",
                    value: formData.address1,
                    onChange: (e) => handleChange('address1', e.target.value)
                  }}
                />
                {errors.address1 && <span className="text-red-500 text-sm">{errors.address1}</span>}
              </div>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Area"
                  inputProps={{
                    type: "text",
                    placeholder: "",
                    value: formData.area,
                    onChange: (e) => handleChange('area', e.target.value)
                  }}
                />
                {errors.area && <span className="text-red-500 text-sm">{errors.area}</span>}
              </div>
            </div>

            {/* Address 2 & City */}
            <div className='flex flex-col md:flex-row gap-8'>
              <div className='pt-6 w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText=""
                  inputProps={{
                    type: "text",
                    placeholder: "Address Line 2",
                    value: formData.address2,
                    onChange: (e) => handleChange('address2', e.target.value)
                  }}
                />
              </div>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Town/City"
                  inputProps={{
                    type: "text",
                    value: formData.city,
                    onChange: (e) => handleChange('city', e.target.value)
                  }}
                />
                {errors.city && <span className="text-red-500 text-sm">{errors.city}</span>}
              </div>
            </div>

            {/* Occupation & Postal Code */}
            <div className='flex flex-col md:flex-row gap-8'>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Occupation"
                  inputProps={{
                    type: "text",
                    placeholder: "e.g. Doctor",
                    value: formData.occupation,
                    onChange: (e) => handleChange('occupation', e.target.value)
                  }}
                />
                {errors.occupation && <span className="text-red-500 text-sm">{errors.occupation}</span>}
              </div>
              <div className='w-sm'>
                <FormRow
                  inputVariant="default"
                  formVariant='standard'
                  labelVariant='default'
                  labelText="Postal Code"
                  inputProps={{
                    type: "text",
                    value: formData.postalCode,
                    onChange: (e) => handleChange('postalCode', e.target.value)
                  }}
                />
                {errors.postalCode && <span className="text-red-500 text-sm">{errors.postalCode}</span>}
              </div>
            </div>

            {/* Caution Box */}
            <div className='flex flex-row items-center gap-x-3 py-2 px-4 bg-[#E6E9EE] my-4 w-[75%]'>
              <div className='md:w-[13px] w-[20px]'>
                <img src={caution} alt="Caution" className='w-[100%]' />
              </div>
              <p className='text-[.8rem] text-[var(--primary-color)]'>
                Do make sure your name matches the name on your government issued account or your transfers might be delayed.
              </p>
            </div>

            {/* Submit Button */}
            <div className='pt-2 w-[180px] mb-8'>
              {successMessage && <p className="text-green-600 text-sm">{successMessage}</p>}
              {errors.general && <p className="text-red-500 text-sm">{errors.general}</p>}

              <Button text="Continue" type="submit" image={<ArrowUp />} />
            </div>

          </div>
        </div>
      </form>
      <RegFooter />
    </div>
  );
}
