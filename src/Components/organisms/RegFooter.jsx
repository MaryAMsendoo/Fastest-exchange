import React from 'react'

export default function RegFooter({className}) {
    return (
      
          <footer className={`${className} fixed bottom-0 z-60 py-4 bg-white md:bg-inherit px-10 w-full`}>
            <div className='flex justify-between gap-8 text-[.9rem] text-[#70798D] font-[500]'>
                <div><p>Fastest is powered by Gandaria Ventures Ltd</p></div>
                <div><p>Payment Policy Terms of Use</p></div>
            </div>
        </footer>
      
    )
}
