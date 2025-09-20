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
    const { mutate: updateProfile, loading: isSubmitting, error: apiError } = usePut('/api/user/profile/');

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
            console.log("Full user data:", user); // Debug log
            
            // Check if user data is in complete_signup nested structure
            const profileData = user.complete_signup || user;
            
            const userData = {
                lastName: profileData.last_name || profileData.lastName || '',
                firstName: profileData.first_name || profileData.firstName || '',
                email: user.email || profileData.email || '', // Email might be at root level
                phone: profileData.phone_number || profileData.phone || '',
                country: profileData.country || '',
                city: profileData.town_city || profileData.city || '',
                idNumber: profileData.identification_number || profileData.idNumber || '',
                postalCode: profileData.postal_code || profileData.postalCode || '',
            };
            
            console.log("Processed userData:", userData); // Debug log
            
            setFormData(userData);
            
            // Set country with fallback to first country in list
            const countryValue = userData.country || countries[0]?.name || '';
            setSelectedCountry(countryValue);
            
            // Ensure formData country is synchronized
            if (!userData.country && countryValue) {
                setFormData(prev => ({ ...prev, country: countryValue }));
            }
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
        if (!formData.idNumber.trim()) newErrors.idNumber = 'ID Number is required';
        if (!formData.city.trim()) newErrors.city = 'Town/City is required';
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
            // Prepare data for API (using snake_case as expected by backend)
            const apiPayload = {
                first_name: formData.firstName,
                last_name: formData.lastName,
                email: formData.email,
                phone_number: formData.phone,
                country: formData.country,
                town_city: formData.city,
                identification_number: formData.idNumber,
                postal_code: formData.postalCode,
            };

            // Call API using usePut hook
            const response = await updateProfile(apiPayload);

            // Create updated user object
            const updatedUser = {
                ...user,
                // Update the nested complete_signup structure if it exists
                ...(user.complete_signup && {
                    complete_signup: {
                        ...user.complete_signup,
                        first_name: response.first_name || formData.firstName,
                        last_name: response.last_name || formData.lastName,
                        phone_number: response.phone_number || formData.phone,
                        country: response.country || formData.country,
                        town_city: response.town_city || formData.city,
                        identification_number: response.identification_number || formData.idNumber,
                        postal_code: response.postal_code || formData.postalCode,
                    }
                }),
                // Also update root level fields for consistency
                email: response.email || formData.email,
                first_name: response.first_name || formData.firstName,
                last_name: response.last_name || formData.lastName,
                phone_number: response.phone_number || formData.phone,
                country: response.country || formData.country,
                town_city: response.town_city || formData.city,
                identification_number: response.identification_number || formData.idNumber,
                postal_code: response.postal_code || formData.postalCode,
            };

            // Update context with the new data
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
                                    labelText="City State"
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

                        {/* Postal Code and ID Number Fields */}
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
                                    labelText="ID Number"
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