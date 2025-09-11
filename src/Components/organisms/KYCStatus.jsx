import React from 'react';
import { useGetKYCList } from '../../hooks/useKYC';
import { KYC_DOC_TYPES } from '../../services/KYCService';

export default function KYCStatus() {
    const { data: kycDocuments, loading, error } = useGetKYCList();

    if (loading) return <div className="p-4">Loading KYC status...</div>;
    if (error) return <div className="p-4 text-red-600">Error: {error}</div>;

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] text-2xl font-bold mb-4'>KYC Status</h1>

            {!kycDocuments || kycDocuments.length === 0 ? (
                <p className="text-gray-600">No KYC documents submitted yet.</p>
            ) : (
                <div className="space-y-4">
                    {kycDocuments.map((doc) => (
                        <div key={doc.id} className="border rounded-lg p-4">
                            <h3 className="font-semibold">
                                {KYC_DOC_TYPES[doc.doc_type] || doc.doc_type}
                            </h3>
                            <p>Number: {doc.doc_number}</p>
                            <p>Status: {doc.status}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}