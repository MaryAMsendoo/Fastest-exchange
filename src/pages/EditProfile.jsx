import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import countries from '../Components/Countries';
import FormRow from '../Components/molecules/FormRow';
import ArrowUp from '../Components/atoms/ArrowUp';
import SelectCountry from '../Components/molecules/SelectCountry';
import PhoneInput from '../Components/molecules/PhoneInput';
import Button from '../Components/atoms/Button';
import { useUser } from '../Components/auth/UserContext';
import Modal from '../Components/atoms/Modal';
import usePut from '../hooks/usePut';

export default function EditProfile() {
    const { user, setUser } = useUser();
    const navigate = useNavigate();
    
    // Use the custom usePut hook for API calls
    const { mutate: updateProfile, loading: isSubmitting, error: apiError } = usePut('/profile/update/');

    const [formData, setFormData] = useState({
        lastName: '',
        firstName: '',
        email: '',
        phone: '',
        country: '',
        city: '',
        idNumber: '',
        postalCode: '',
    });

    const [errors, setErrors] = useState({});
    const [selectedCountry, setSelectedCountry] = useState('');
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (user) {
            console.log("Full user data:", user);
            
            // Extract data from both complete_signup AND root level
            const userData = {
                lastName: user.last_name || user.complete_signup?.last_name || '',
                firstName: user.first_name || user.complete_signup?.first_name || '',
                email: user.email || user.complete_signup?.email || '',
                phone: user.phone || user.complete_signup?.phone || user.complete_signup?.phone_number || '',
                country: user.country || user.complete_signup?.country || '',
                city: user.city || user.complete_signup?.city || user.complete_signup?.town_city || '',
                idNumber: user.tax_id || user.complete_signup?.tax_id || user.complete_signup?.identification_number || '',
                postalCode: user.postal_code || user.complete_signup?.postal_code || '',
            };
            
            console.log("Processed userData:", userData);
            setFormData(userData);
            
            const countryValue = userData.country || countries[0]?.name || '';
            setSelectedCountry(countryValue);
        }
    }, [user]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear field-specific errors when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleSelectCountry = (event) => {
        const value = event.target.value;
        setSelectedCountry(value);
        handleChange('country', value);
    };

    const validateForm = () => {
        const newErrors = {};

        // Required field validations
        if (!formData.lastName.trim()) newErrors.lastName = 'Last Name is required';
        if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
        
        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Invalid email format";
        }
        
        if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
        if (!formData.country.trim()) newErrors.country = 'Country is required';
        if (!formData.idNumber.trim()) newErrors.idNumber = 'Tax ID is required';
        if (!formData.city.trim()) newErrors.city = 'City is required';
        if (!formData.postalCode.trim()) newErrors.postalCode = 'Postal Code is required';

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Clear previous errors
        setErrors({});
        
        // Validate form
        const validationErrors = validateForm();
        
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            // Prepare data for API 
            const apiPayload = {
                first_name: formData.firstName,
                last_name: formData.lastName,
                email: formData.email,
                phone: formData.phone, 
                country: formData.country,
                city: formData.city, 
                tax_id: formData.idNumber, 
                postal_code: formData.postalCode,
            };

            console.log('Sending API payload:', apiPayload); 

            // Call API using usePut hook
            const response = await updateProfile(apiPayload);

            console.log('Profile update RESPONSE:', response);

            // Handle inconsistent field names from backend
            const fixedResponse = {
                ...response,
                last_name: response.Last_name || response.last_name,
                first_name: response.First_name || response.first_name,
            };

            // Update local formData state with the response
            setFormData(prev => ({
                ...prev,
                firstName: fixedResponse.first_name || formData.firstName,
                lastName: fixedResponse.last_name || formData.lastName,
                email: fixedResponse.email || formData.email,
                phone: fixedResponse.phone || formData.phone,
                country: fixedResponse.country || formData.country,
                city: fixedResponse.city || formData.city,
                idNumber: fixedResponse.tax_id || formData.idNumber,
                postalCode: fixedResponse.postal_code || formData.postalCode,
            }));

            // Create updated user object using the API response directly
            const updatedUser = {
                ...user,
                // Update root level fields with API response data
                email: fixedResponse.email || formData.email,
                first_name: fixedResponse.first_name || formData.firstName,
                last_name: fixedResponse.last_name || formData.lastName,
                phone: fixedResponse.phone || formData.phone,
                country: fixedResponse.country || formData.country,
                city: fixedResponse.city || formData.city,
                tax_id: fixedResponse.tax_id || formData.idNumber,
                postal_code: fixedResponse.postal_code || formData.postalCode,
                
                // Also update the nested complete_signup if it exists
                ...(user.complete_signup && {
                    complete_signup: {
                        ...user.complete_signup,
                        email: fixedResponse.email || formData.email,
                        first_name: fixedResponse.first_name || formData.firstName,
                        last_name: fixedResponse.last_name || formData.lastName,
                        phone: fixedResponse.phone || formData.phone,
                        country: fixedResponse.country || formData.country,
                        city: fixedResponse.city || formData.city,
                        tax_id: fixedResponse.tax_id || formData.idNumber,
                        postal_code: fixedResponse.postal_code || formData.postalCode,
                    }
                })
            };

            console.log(' Updating user context with:', updatedUser);
            
            //  Update the context with the confirmed API response
            setUser(updatedUser);

            console.log('Profile updated successfully:', response);
            
            // Show success modal
            setShowModal(true);
            
        } catch (error) {
            console.error('Failed to update profile:', error);
            
            // Handle specific error cases
            if (error.message) {
                setErrors({ submit: error.message });
            } else {
                setErrors({ submit: 'Failed to update profile. Please try again.' });
            }
        }
    };

    const handleModalContinue = () => {
        setShowModal(false);
        
        // Navigate normally since context is updated with latest data
        navigate('/dashboard/settings');
    };

    return (
        <div className='relative'>
            <form onSubmit={handleSubmit}>
                <div className='pb-20 md:py-[2%] py-[5%]'>
                    <div className='flex flex-col gap-3'>
                        {/* Name Fields */}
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
                                        onChange: (e) => handleChange('lastName', e.target.value),
                                        disabled: isSubmitting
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
                                        onChange: (e) => handleChange('firstName', e.target.value),
                                        disabled: isSubmitting
                                    }}
                                />
                                {errors.firstName && <span className="text-red-500 text-sm">{errors.firstName}</span>}
                            </div>
                        </div>

                        {/* Email and Phone Fields */}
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
                                        disabled: isSubmitting
                                    }}
                                />
                                {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
                            </div>
                            <div className='w-sm'>
                                <PhoneInput
                                    value={formData.phone}
                                    onChange={(value) => handleChange('phone', value)}
                                    disabled={isSubmitting}
                                />
                                {errors.phone && <span className="text-red-500 text-sm">{errors.phone}</span>}
                            </div>
                        </div>

                        {/* Country and City Fields */}
                        <div className='flex flex-col md:flex-row gap-8'>
                            <div className='w-sm'>
                                <SelectCountry
                                    text='Country'
                                    labelVariant='default'
                                    htmlFor='countries'
                                    value={selectedCountry}
                                    onChange={handleSelectCountry}
                                    disabled={isSubmitting}
                                />
                                {errors.country && <span className="text-red-500 text-sm">{errors.country}</span>}
                            </div>
                            <div className='w-sm'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="City"
                                    inputProps={{
                                        type: "text",
                                        placeholder: "e.g. Lagos",
                                        value: formData.city,
                                        onChange: (e) => handleChange('city', e.target.value),
                                        disabled: isSubmitting
                                    }}
                                />
                                {errors.city && <span className="text-red-500 text-sm">{errors.city}</span>}
                            </div>
                        </div>

                        {/* Postal Code and Tax ID Fields */}
                        <div className='flex flex-col md:flex-row gap-8'>
                            <div className='w-sm'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="Postal Code"
                                    inputProps={{
                                        type: "text",
                                        placeholder: "e.g. 100001",
                                        value: formData.postalCode,
                                        onChange: (e) => handleChange('postalCode', e.target.value),
                                        disabled: isSubmitting
                                    }}
                                />
                                {errors.postalCode && <span className="text-red-500 text-sm">{errors.postalCode}</span>}
                            </div>
                            <div className='w-sm'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="Tax ID"
                                    inputProps={{
                                        type: "text",
                                        placeholder: "e.g. 12345678901",
                                        value: formData.idNumber,
                                        onChange: (e) => handleChange('idNumber', e.target.value),
                                        disabled: isSubmitting
                                    }}
                                />
                                {errors.idNumber && <span className="text-red-500 text-sm">{errors.idNumber}</span>}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className='pt-4 mb-[5%] w-[180px]'>
                            <Button 
                                text={isSubmitting ? "Updating..." : "Continue"} 
                                type="submit" 
                                image={<ArrowUp />}
                                disabled={isSubmitting}
                            />
                        </div>

                        {/* Error Messages */}
                        {errors.submit && (
                            <div className="text-red-500 text-sm mt-2">{errors.submit}</div>
                        )}

                        {apiError && !errors.submit && (
                            <div className="text-red-500 text-sm mt-2">{apiError}</div>
                        )}

                        {/* Success Modal */}
                        {showModal && (
                            <Modal
                                onContinue={handleModalContinue}
                                title="Profile Updated Successfully"
                                message="Your profile has been updated successfully. This information will be used for transaction validation."
                            />
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
}