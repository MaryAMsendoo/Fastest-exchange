import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import countries from '../Components/Countries';
import FormRow from '../Components/molecules/FormRow';
import ArrowUp from '../Components/atoms/ArrowUp';
import SelectCountry from '../Components/molecules/SelectCountry';
import PhoneInput from '../Components/molecules/PhoneInput';
import Button from '../Components/atoms/Button';
import { useUser } from '../Components/auth/UserContext';
import mockUser from '../Components/MockUser';
import Modal from '../Components/atoms/Modal';

export default function EditProfile() {
    const { user, setUser } = useUser();
    const navigate = useNavigate();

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
            setFormData({
                lastName: user.lastName || '',
                firstName: user.firstName || '',
                email: user.email || '',
                phone: user.phone || '',
                country: user.country || '',
                city: user.city || '',
                idNumber: user.idNumber || '',
                postalCode: user.postalCode || '',
            });
            setSelectedCountry(user.country || countries[0]?.name || '');
        }
    }, [user]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: '' }));
    };

    const handleSelectCountry = (event) => {
        const value = event.target.value;
        setSelectedCountry(value);
        handleChange('country', value);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const newErrors = {};

        if (!formData.lastName.trim()) newErrors.lastName = 'Last Name is required';
        if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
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

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            const updatedUser = {
                ...user,
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                country: formData.country,
                area: formData.idNumber,
                city: formData.city,
                postalCode: formData.postalCode,
            };

            Object.assign(mockUser, updatedUser);
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            console.log('Updated:', updatedUser);

            setShowModal(true); // show modal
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
                                <PhoneInput
                                    value={formData.phone}
                                    onChange={(value) => handleChange('phone', value)}
                                />
                                {errors.phone && <span className="text-red-500 text-sm">{errors.phone}</span>}
                            </div>
                        </div>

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
                            <div className='w-sm'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="City State"
                                    inputProps={{
                                        type: "text",
                                        value: formData.city,
                                        onChange: (e) => handleChange('city', e.target.value)
                                    }}
                                />
                                {errors.city && <span className="text-red-500 text-sm">{errors.city}</span>}
                            </div>
                        </div>

                        <div className='flex flex-col md:flex-row gap-8'>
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
                            <div className='w-sm'>
                                <FormRow
                                    inputVariant="default"
                                    formVariant='standard'
                                    labelVariant='default'
                                    labelText="ID Number"
                                    inputProps={{
                                        type: "text",
                                        value: formData.idNumber,
                                        onChange: (e) => handleChange('idNumber', e.target.value)
                                    }}
                                />
                                {errors.idNumber && <span className="text-red-500 text-sm">{errors.idNumber}</span>}
                            </div>
                        </div>

                        <div className='pt-4 mb-[5%] w-[180px]'>
                            <Button text="Continue" type="submit" image={<ArrowUp />} />
                        </div>

                        {/* Modal shown after successful submission */}
                        {showModal && (
                            <Modal
                                onContinue={handleModalContinue}
                                title="Profile Updated Successfully"
                                message="Kindly use this information for subsequent transaction validation"
                            />
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
}
