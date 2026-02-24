import React, { useEffect, useState } from 'react';
import bglogo from '../../assets/bgvectortrees.png';
import FormRow from '../molecules/FormRow';
import caution from "../../assets/caution.png";
import ArrowUp from '../atoms/ArrowUp';
import RegFooter from '../organisms/RegFooter';
import RegNavbar from '../organisms/RegNavbar';
import { useNavigate, useLocation } from 'react-router-dom';
import SelectCountry from '../molecules/SelectCountry';
import PhoneInput from '../molecules/PhoneInput';
import Button from '../atoms/Button';
import { useUser } from './UserContext';
import usePost from '../../hooks/usePost';
import { toastError, toastSuccess } from '../../services/toastService';
import Loader from '../atoms/Loader';

// Country mapping: display name to country code
const countryNameToPhoneCode = {
  'Nigeria': 'NG',
  'Uganda': 'UG',
  'Ghana': 'GH',
  'Kenya': 'KE',
  'South Africa': 'ZA',
};

export default function CompleteSignup() {
  const navigate = useNavigate();
  const location = useLocation();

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

  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get('token');
  const urlEmail = queryParams.get('email');

  const [errors, setErrors] = useState({});
  const [selectedCountry, setSelectedCountry] = useState('Nigeria');
  const { setUser } = useUser();
  const [successMessage, setSuccessMessage] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { mutate, loading: hookLoading, error } = usePost('/auth/complete-signup');

  // Combined loading state
  const loading = isSubmitting || hookLoading;

  // Validate token on component mount
  useEffect(() => {
    if (!token) {
      toastError('Invalid or missing verification. Please check your verification link.');
      setIsTokenValid(false);

      // Redirect to signup after 3 seconds if token is missing
      const timer = setTimeout(() => {
        navigate('/');
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      setIsTokenValid(true);
      setErrors({});
    }
  }, [token, navigate]);

  // Load email from URL or localStorage
  useEffect(() => {
    if (urlEmail) {
      setFormData(prev => ({ ...prev, email: urlEmail }));
      localStorage.setItem('signup_email', urlEmail);
    } else {
      const savedEmail = localStorage.getItem('signup_email');
      if (savedEmail) {
        setFormData(prev => ({ ...prev, email: savedEmail }));
      }
    }
  }, [urlEmail]);

  // Clear messages when component unmounts
  useEffect(() => {
    return () => {
      setErrors({});
      setSuccessMessage('');
    };
  }, []);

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
    setIsSubmitting(true);

    if (!isTokenValid) {
      setErrors({ general: 'Invalid verification. Please request a new verification link.' });
      setIsSubmitting(false);
      return;
    }

    const newErrors = {};

    // Validation code
    if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last Name is required';
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.country.trim()) newErrors.country = 'Country is required';
    if (!formData.dob.trim()) newErrors.dob = 'Date of Birth is required';
    if (!formData.address1.trim()) newErrors.address1 = 'Residential Address is required';
    if (!formData.area.trim()) newErrors.area = 'Area is required';
    if (!formData.city.trim()) newErrors.city = 'Town/City is required';
    if (!formData.occupation.trim()) newErrors.occupation = 'Occupation is required';
    if (!formData.postalCode.trim()) newErrors.postalCode = 'Postal Code is required';

    setErrors(newErrors);

    // If any validation failed, stop here
    if (Object.keys(newErrors).length > 0) {
      setIsSubmitting(false);
      return;
    }

    // Convert country name to code
    const countryCode = countryNameToPhoneCode[formData.country] || formData.country;

    const payload = {
      token: token,
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      phone_number: formData.phone,
      date_of_birth: formData.dob,
      country: countryCode,
      residential_area_1: formData.address1,
      residential_area_2: formData.address2,
      area: formData.area,
      town_city: formData.city,
      occupation: formData.occupation,
      postal_code: formData.postalCode,
    };

    try {
      const response = await mutate(payload);

      toastSuccess('Signup completed successfully');

      // After successful API call:
      const userData = {
        email: response.user?.email || formData.email,
        firstName: response.user?.first_name || response.user?.firstName || formData.firstName,
        lastName: response.user?.last_name || response.user?.lastName || formData.lastName,
        isProfileComplete: true,
        isPasswordSet: true,
        // Include all user data from API response
        ...response.user
      };

      setUser(userData);

      // Store the complete form data separately
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('signupData', JSON.stringify(formData));

      setTimeout(() => {
        navigate(`/login`);
      }, 2000);
    } catch (err) {
      let errorMsg = err.message || "Account Creation Failed";

      if (err.response?.data) {
        const errorData = err.response.data;
        if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (errorData.email) {
          errorMsg = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
        } else if (typeof errorData === 'object') {
          const firstErrorKey = Object.keys(errorData)[0];
          const firstError = errorData[firstErrorKey];
          errorMsg = Array.isArray(firstError) ? firstError[0] : firstError;
        }
      }

      toastError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='relative pt-17'>
      <RegNavbar />

      {/* Loading overlay */}
      {loading && <Loader />}

      <div style={{ backgroundImage: `url(${bglogo})` }} className="bg-cover bg-center bg-no-repeat leading-[1.5]">
        <div className="max-h-[10%] px-[8%] py-[2%]">
          <h1 className='text-[2.2rem] text-[#002455] font-[700]'>Complete your <span className='text-[#D71E7E]'>Sign-Up</span></h1>
          <p className='text-[1rem] text-[#555D68] font-[400]'>Enter your personal details to complete your Sign-up process</p>
          {!isTokenValid && (
            <p className='text-red-600 text-sm mt-2'>Invalid verification token. Please check your email for a valid link.</p>
          )}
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
                  labelText="First Name"
                  inputProps={{
                    type: "text",
                    placeholder: "e.g. John",
                    value: formData.firstName,
                    onChange: (e) => handleChange('firstName', e.target.value),
                    disabled: loading || !isTokenValid
                  }}
                />
                {errors.firstName && <span className="text-red-500 text-sm">{errors.firstName}</span>}
              </div>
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
                    onChange: (e) => handleChange('lastName', e.target.value),
                    disabled: loading || !isTokenValid
                  }}
                />
                {errors.lastName && <span className="text-red-500 text-sm">{errors.lastName}</span>}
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
                    onChange: (e) => handleChange('email', e.target.value),
                    disabled: true
                  }}
                />
                {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
              </div>
              <div className='w-sm'>
                <label className="block text-[1rem] font-medium mt-1 text-gray-500 mb-2">
                  Phone Number
                </label>
                <PhoneInput
                  value={formData.phone}
                  onChange={(value) => handleChange('phone', value)}
                  disabled={loading || !isTokenValid}
                  country={countryNameToPhoneCode[selectedCountry]}

                />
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
                  disabled={loading || !isTokenValid}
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
                    max: new Date().toISOString().split("T")[0],
                    disabled: loading || !isTokenValid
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
                    onChange: (e) => handleChange('address1', e.target.value),
                    disabled: loading || !isTokenValid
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
                    onChange: (e) => handleChange('area', e.target.value),
                    disabled: loading || !isTokenValid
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
                    onChange: (e) => handleChange('address2', e.target.value),
                    disabled: loading || !isTokenValid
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
                    onChange: (e) => handleChange('city', e.target.value),
                    disabled: loading || !isTokenValid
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
                    onChange: (e) => handleChange('occupation', e.target.value),
                    disabled: loading || !isTokenValid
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
                    onChange: (e) => handleChange('postalCode', e.target.value),
                    disabled: loading || !isTokenValid
                  }}
                />
                {errors.postalCode && <span className="text-red-500 text-sm">{errors.postalCode}</span>}
              </div>
            </div>

            {/* Caution Box */}
            <div className='flex flex-row items-center gap-x-3 py-2 px-4 bg-[#E6E9EE] my-4 w-[75%]'>
              <div className='md:w-[20px] w-[50px]'>
                <img src={caution} alt="Caution" className='w-[100%]' />
              </div>
              <p className='md:text-[.9rem] text-[.8rem] text-[var(--primary-color)]'>
                Do make sure your name matches the name on your government issued account or your transfers might be delayed.
              </p>
            </div>

            {/* Submit Button */}
            <div className='pt-2 w-[180px] mb-8'>
              {successMessage && <p className="text-green-600 text-sm mb-2">{successMessage}</p>}
              {errors.general && <p className="text-red-500 text-sm mb-2">{errors.general}</p>}
              {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

              <Button
                label={loading ? <Loader /> : 'Continue'}
                buttonVariant='primary'
                image={!loading && <ArrowUp />}
                type="submit"
                disabled={loading || !isTokenValid}
              />
            </div>

          </div>
        </div>
      </form>
      <div className='bg-white mt-8'>
        <RegFooter />
      </div>
    </div>
  );
}