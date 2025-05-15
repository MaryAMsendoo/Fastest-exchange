/** @format */
import React from 'react'
import {Search, Bell, LogOut, Settings, User} from 'lucide-react';

// Molecule: Search Input
const SearchInput = () => {
  return (
    <>
    <div className="relative">
    <Search
      className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
      size={16}
    />
    <input
      type="text"
      placeholder="Search"
      className="pl-8 pr-4 py-2 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full md:w-64"
    />
  </div>
    
    </>
  )
}

export default SearchInput




