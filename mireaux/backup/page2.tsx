'use client'; 

import React, { useState, useEffect } from 'react';

// NOTE: Next.js specific imports (next/font/google, next/image) have been
// replaced with standard web equivalents to ensure compatibility in this environment.

// Helper function to inject external fonts via CSS @import
const LoadFonts = () => (
	<style dangerouslySetInnerHTML={{__html: `
		@import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Playfair+Display:wght@400;500&family=Inter:wght@400&display=swap');
		
		/* Using generic class names to reference the imported fonts */
		.font-cinzel { font-family: 'Cinzel Decorative', serif; }
		.font-playfair { font-family: 'Playfair Display', serif; }
		.font-inter { font-family: 'Inter', sans-serif; }

		/* Custom Animation: slide-in-bottom */
		@-webkit-keyframes slide-in-bottom {
				0% { -webkit-transform: translateY(100px); transform: translateY(100px); opacity: 0; }
				100% { -webkit-transform: translateY(0); transform: translateY(0); opacity: 1; }
		}
		@keyframes slide-in-bottom {
				0% { -webkit-transform: translateY(100px); transform: translateY(100px); opacity: 0; }
				100% { -webkit-transform: translateY(0); transform: translateY(0); opacity: 1; }
		}
		.slide-in-bottom {
				-webkit-animation: slide-in-bottom 1s cubic-bezier(.25,.46,.45,.94) both;
				animation: slide-in-bottom 1s cubic-bezier(.25,.46,.45,.94) both;
		}
	`}} />
);


// Mock class names for font usage, replacing Next.js font objects
const cinzelClassName = 'font-cinzel'; 
const playfairClassName = 'font-playfair';
const interClassName = 'font-inter';


// --- LANDING PAGE COMPONENT ---
const LandingPage = () => {
	const [scrolled, setScrolled] = useState(false);

	useEffect(() => {
		const handleScroll = () => {
			// Adjust this scroll threshold as needed to trigger the animation
			if (window.scrollY > 300) {
				setScrolled(true);
			} else {
				setScrolled(false);
			}
		};

		window.addEventListener('scroll', handleScroll);
		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	// Mock paths for standard <img> tags - only keeping the compass image
	const compassImage = "/compass.png"; // Placeholder for /compass.png
	
	// Navigation Links data (to allow easy management of state and links)
	const navLinks = [
		{ name: 'HOME', href: '#', isActive: true }, 
		{ name: 'ABOUT US', href: '/about', isActive: false }, 
		{ name: 'GALLERY', href: '/gallery', isActive: false },
		{ name: 'SERVICES', href: '/services', isActive: false },
		{ name: 'CONTACT', href: '/contact', isActive: false },
	];


	return (
		<>
			<LoadFonts /> {/* Inject font styles and custom animation */}
			
			{/* Main container with global font and dynamic background color */}
			<div className={`relative min-h-[200vh] ${interClassName}`}>
				
				{/* The fixed background pattern divs have been removed. 
				    The solid color background will now be managed entirely by the inner div. */}
				
				{/* Main content wrapper - This will handle the background color transition */}
				<div className={`relative z-20 min-h-[200vh] transition-colors duration-1000 ease-in-out
								 ${scrolled ? 'bg-[#324545]' : 'bg-[#EFEAE3]'}`}>

					{/* Navigation (z-50) */}
					<nav className={`fixed top-0 left-0 right-0 z-50
											 transition-colors duration-1000 ease-in-out
											 ${scrolled ? 'border-b border-[#D8D2C6]/50 bg-[#324545]' : 'border-b border-[#D8D2C6] bg-[#EFEAE3]'}`}>
							
							{/* Inner Container: Centers content within the full-width nav bar and applies padding */}
							<div className="flex items-center justify-between p-6 mx-auto max-w-7xl">
								
								{/* Left Element: Mobile Burger Icon (Visible on small screens) / Placeholder (Hidden on small screens) */}
								<div className="text-3xl cursor-pointer">
										{/* Burger Icon */}
										<span className="md:hidden">☰</span>
										{/* Desktop Placeholder: Matches the size of the burger icon for perfect centering */}
										<span className="hidden md:inline-block text-transparent pointer-events-none">☰</span>
								</div>
								
								{/* Center Element: Desktop Links */}
								<ul className={`hidden md:flex flex-1 justify-center space-x-10 text-xl tracking-wider ${cinzelClassName}`}>
										{navLinks.map((link) => (
												<li key={link.name}>
														<a 
																href={link.href} 
																className={`hover:text-white transition duration-300 
																				${link.isActive ? 'border-b-2 border-current' : ''} 
																				${scrolled ? 'text-[#D8D2C6]' : 'text-[#576F6D]'}`}
														>
																{link.name}
														</a>
												</li>
										))}
								</ul>
								
								{/* Right Element: Placeholder (Hidden on small screens) */}
								<div className="text-3xl cursor-pointer">
										{/* Desktop Placeholder: Matches the size of the burger icon for perfect centering */}
										<span className="md:hidden"></span> {/* Empty on mobile */}
										<span className="hidden md:inline-block text-transparent pointer-events-none">☰</span>
								</div>
							</div>
					</nav>

					{/* Hero Section */}
					<section className="relative h-screen flex flex-col items-center justify-center text-center">
						
						{/* Container for the primary hero elements (Mireaux + Compass) */}
						<div className={`absolute inset-0 flex flex-col items-center justify-center 
													 transition-all duration-1000 ease-in-out z-30
													 ${scrolled 
															// FIX: Use translate-y to move the element into view and scale it down.
															// We are translating it up by roughly half its initial height, then scaling.
															? 'transform scale-[0.3] translate-y-[-45vh] lg:translate-y-[-40vh] opacity-100' 
															: 'transform scale-100 translate-y-0 opacity-100'
														}`}>

							{/* Upper Mireaux Text - INCREASED SIZE */}
							<h1 className={`text-[20vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
															transition-colors duration-1000 ease-in-out z-20 absolute 
															${cinzelClassName}
															${scrolled 
																	? 'text-[#D8D2C6]/30 -translate-y-1/2' 
																	: 'text-[#576F6D]/30 -translate-y-[55%]'
																}`}>
								MIREAUX
							</h1>

							{/* Lower Mireaux Text - INCREASED SIZE */}
							<h1 className={`text-[20vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
															transition-colors duration-1000 ease-in-out z-20 absolute 
															${cinzelClassName}
															${scrolled 
																	? 'text-[#D8D2C6]/70 translate-y-1/2'
																	: 'text-[#576F6D]/70 translate-y-[55%]'
																}`}>
								MIREAUX
							</h1>

							{/* Compass - Centered between the Mireaux texts, on top, now much larger */}
							<div className={`transition-all duration-1000 ease-in-out relative z-40 
															w-[400px] h-[400px] lg:w-[500px] lg:h-[500px]`}>
								<img
									src={compassImage}
									alt="Compass"
									className="w-full h-full object-contain"
									// Placeholder fallback
									onError={(e) => { e.currentTarget.src = "https://placehold.co/500x500/324545/D8D2C6/png?text=COMPASS"; }} 
								/>
							</div>
						</div>

						{/* Tagline - Beneath everything, fades out on scroll */}
						<p className={`absolute bottom-[10vh] text-2xl tracking-widest transition-opacity duration-500 ease-in-out z-40
													 ${playfairClassName}
													 ${scrolled ? 'opacity-0' : 'opacity-100 text-[#576F6D]'}`}>
							ELEGANCE MEETS ESCAPE
						</p>
					</section>

					{/* Scrolled Content Section - MODIFIED: justify-center -> justify-end and added padding/margin */}
					<section className={`relative min-h-screen flex flex-col items-center justify-end p-8 pb-20
															 transition-opacity duration-500 ease-in-out 
															 ${scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
						
						{/* THIRD LARGE MIREAUX TEXT - Background element for the dark section. */}
						<h1 className={`absolute top-10 md:top-20 right-0 left-0 text-center
														 text-[25vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
														 ${cinzelClassName} text-[#D8D2C6]/10 pointer-events-none z-0
														 ${scrolled ? 'slide-in-bottom' : ''}`}>
							MIREAUX
						</h1>

						<div className="max-w-4xl text-center text-[#D8D2C6] relative z-10 mt-40"> {/* Added mt-40 to ensure space below the header and push content slightly */}
							{/* New content appearing on scroll */}
							<h2 className={`text-4xl font-normal tracking-wide uppercase ${playfairClassName} mb-4`}> 
								CURATING JOURNEYS THAT TRANSCEND THE ORDINARY
							</h2>
							<p className={`text-xl ${interClassName} mb-12`}>
								DISCOVER THE ART OF TRAVEL WITH MIREAUX.
							</p>
							<div className="flex flex-col md:flex-row gap-6 justify-center">
								<button className="px-10 py-4 border border-[#D8D2C6] text-lg tracking-wider rounded-lg
																 hover:bg-[#D8D2C6] hover:text-[#324545] transition duration-300">
									START YOUR JOURNEY
								</button>
								<button className="px-10 py-4 border border-[#D8D2C6] text-lg tracking-wider rounded-lg
																 hover:bg-[#D8D2C6] hover:text-[#324545] transition duration-300">
									EXPLORE DESTINATIONS
								</button>
							</div>
						</div>
					</section>
					
					{/* The h-64 padding div at the end has been removed. */}
					
				</div>
			</div>
		</>
	);
};

export default LandingPage;
