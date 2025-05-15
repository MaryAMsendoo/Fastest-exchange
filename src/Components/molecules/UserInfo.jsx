/** @format */import React from 'react'
// Molecule: User Info
const UserInfo = ({ name, date }) => {
  return <>
  <div className="block">
    <p className="text-sm font-medium">Hi {name}</p>
    <p className="text-xs text-gray-500">{date}</p>
  </div>
  
  </>;
};

export default UserInfo

