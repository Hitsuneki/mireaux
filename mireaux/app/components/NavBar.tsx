'use client';

import React, { useState } from 'react';
import { Cinzel_Decorative } from 'next/font/google';

// Font definition
const cinzel = Cinzel_Decorative({
  weight: ['400', '700'],
  subsets: ['latin'],
});

// Define the structure for the navigation links
const navLinks = [
  { name: 'HOME', href: '#home', isActive: true }, 
  { name: 'ABOUT US', href: '#about', isActive: false }, 
  { name: 'GALLERY', href: '#gallery', isActive: false },
  { name: 'SERVICES', href: '#services', isActive: false },
  { name: 'CONTACT', href: '#contact', isActive: false },
];

interface NavBarProps {
  // Prop to handle the dynamic coloring based on scroll state from the parent page
  scrolled: boolean;
}

const NavBar: React.FC<NavBarProps> = ({ scrolled }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Dynamic colors based on scroll state
  // Initial state (light background) => dark text (#576F6D)
  // Scrolled state (dark background) => light text (#D8D2C6)
  const navTextColor = scrolled ? 'text-[#D8D2C6]' : 'text-[#576F6D]';
  const navDividerColor = scrolled ? 'bg-[#D8D2C6]' : 'bg-[#576F6D]';

  return (
    <>
      {/* Navigation bar is fixed at the top */}
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center p-6 mx-auto max-w-7xl
                       transition-colors duration-1000 ease-in-out
                       ${scrolled ? 'border-b border-[#D8D2C6]/50 bg-[#324545]' : 'border-b border-[#D8D2C6] bg-[#EFEAE3]'}`}>
        
        {/* Burger Icon (Mobile View) - Toggles Sidebar, positioned to the left */}
        <button
          onClick={() => setIsSidebarOpen(true)}
          className={`absolute left-6 text-3xl cursor-pointer md:hidden z-50 ${navTextColor} transition duration-300`}
          aria-label="Open menu"
        >
          ☰
        </button>

        {/* Navigation Links - Centered on Desktop */}
        <div className={`flex flex-1 justify-center ${cinzel.className}`}>
          <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
            {navLinks.map((link, index) => (
              <li 
                key={link.name} 
                // Removed navTextColor from <li> and kept only divider logic
                className={`relative group
                            ${index > 0 ? 
                              `before:content-[""] before:block before:absolute before:left-[-1.25rem] before:top-1/2 before:-translate-y-1/2 before:w-px before:h-4 before:opacity-50 ${navDividerColor}` 
                              : ''
                            }`}
              >
                <a 
                  href={link.href} 
                  // FIXED: Use conditional hover color for proper contrast in both states.
                  className={`${navTextColor} ${scrolled ? 'hover:text-white' : 'hover:text-[#324545]'} transition duration-300`}
                >
                  {link.name}
                </a>

                {/* Custom Underline uses bg-current, which now references the <a> color */}
                <div className={`absolute left-0 right-0 bottom-[-8px] h-0.5 
                                 bg-current transition-all duration-300 transform scale-x-0
                                 group-hover:scale-x-100 ${link.isActive ? 'scale-x-100' : ''}`}>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* --- MOBILE SIDEBAR --- */}
      {/* Overlay */}
      <div 
        onClick={() => setIsSidebarOpen(false)}
        className={`fixed inset-0 z-40 bg-black transition-opacity duration-300 
                    ${isSidebarOpen ? 'opacity-50 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      ></div>

      {/* Sidebar Content */}
      <div className={`fixed top-0 left-0 h-full w-64 p-6 z-50 shadow-2xl transition-transform duration-300 ease-in-out 
                       ${scrolled ? 'bg-[#324545] text-[#D8D2C6]' : 'bg-[#EFEAE3] text-[#576F6D]'}
                       ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <button 
          onClick={() => setIsSidebarOpen(false)}
          className="text-4xl absolute top-4 right-4"
          aria-label="Close menu"
        >
          &times;
        </button>

        <h3 className={`text-2xl mt-10 mb-8 border-b pb-2 ${cinzel.className}`}>Navigation</h3>
        <ul className={`flex flex-col space-y-4 text-lg ${cinzel.className}`}>
          {navLinks.map((link) => (
            <li key={`mobile-${link.name}`}>
              <a 
                href={link.href} 
                onClick={() => setIsSidebarOpen(false)}
                className={`block py-1 hover:text-white transition duration-300 
                            ${link.isActive ? 'border-l-4 pl-2 border-current font-bold' : ''}`}
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default NavBar;
