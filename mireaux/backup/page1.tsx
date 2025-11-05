'use client'; 

import React, { useState, useEffect } from 'react';

// --- COLOR PALETTE (MOVED TO TOP FOR GLOBAL ACCESS) ---
const COLOR_LIGHT_BEIGE = '#f0efe6'; // Background
const COLOR_DEEP_TIDE = '#405a5c';   // Dark Text & CTA Background
const COLOR_MUTED_SAGE = '#c3c1af';  // Divider & Gallery Background
const COLOR_SEA_SAGE = '#5f7e7b';    // Accent/Hover & Footer Background

// Helper function to inject external fonts via CSS @import
const LoadFonts = () => (
  <style dangerouslySetInnerHTML={{__html: `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Playfair+Display:wght@400;500;700&family=Inter:wght@400&display=swap');
    
    /* Using generic class names to reference the imported fonts */
    .font-cinzel { font-family: 'Cinzel Decorative', serif; }
    .font-playfair { font-family: 'Playfair Display', serif; }
    .font-inter { font-family: 'Inter', sans-serif; }

    /* FIX: Ensure the base page background is light beige to prevent black background */
    html, body {
        background-color: ${COLOR_LIGHT_BEIGE};
    }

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

  // Removed floral pattern variables.
  const compassImage = "https://placehold.co/500x500/405a5c/f0efe6/png?text=COMPASS"; 
  
  // Navigation Links data
  const navLinks = [
    { name: 'HOME', href: '#', isActive: true }, 
    { name: 'ABOUT US', href: '#mission', isActive: false }, 
    { name: 'GALLERY', href: '#gallery', isActive: false },
    { name: 'SERVICES', href: '#services', isActive: false },
    { name: 'CONTACT', href: '#cta', isActive: false },
  ];

  const ServiceCard = ({ title, description, imagePrompt }) => (
    <div className="rounded-lg border border-gray-300 p-6 text-center transition duration-300 hover:border-gray-500 bg-white shadow-lg">
      <img 
        src={`https://placehold.co/600x400/${COLOR_DEEP_TIDE.substring(1)}/${COLOR_LIGHT_BEIGE.substring(1)}?text=${imagePrompt.replace(/\s/g, '+')}`} 
        alt={title}
        className="w-full h-40 object-cover mb-4 rounded"
      />
      <h3 className={`text-2xl font-semibold ${playfairClassName} text-[${COLOR_DEEP_TIDE}] mb-3`}>{title}</h3>
      <p className={`text-md ${interClassName} text-[${COLOR_DEEP_TIDE}] mb-6`}>{description}</p>
      <button className={`px-6 py-2 border border-[${COLOR_MUTED_SAGE}] text-sm tracking-wider rounded-full 
                          text-[${COLOR_DEEP_TIDE}] hover:bg-[${COLOR_SEA_SAGE}] hover:text-white transition duration-300`}>
        Explore
      </button>
    </div>
  );

  const GalleryImage = ({ imagePrompt }) => (
    <div className="relative rounded-lg overflow-hidden shadow-xl">
      <img 
        src={`https://placehold.co/400x550/${COLOR_DEEP_TIDE.substring(1)}/${COLOR_LIGHT_BEIGE.substring(1)}/png?text=${imagePrompt.replace(/\s/g, '+')}`} 
        alt={imagePrompt}
        className="w-full h-full object-cover"
      />
      <div className={`absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 hover:opacity-100 transition duration-300`}>
        <p className={`text-white text-lg font-bold ${playfairClassName} p-4`}>{imagePrompt}</p>
      </div>
    </div>
  );

  return (
    <>
      <LoadFonts /> {/* Inject font styles and custom animation */}
      
      {/* Main container with global font and dynamic background color */}
      <div className={`relative min-h-[400vh] ${interClassName}`}>
        
        {/*
          Removed: Fixed Background Image - Floral pattern (Full-screen, light opacity)
          Removed: DUAL FIXED FLORAL PATTERNS AT THE BOTTOM
          The background is now managed entirely by the main content wrapper's color classes.
        */}

        {/* Main content wrapper - FIX: Use inline style for dynamic background color. 
          The Tailwind transition-colors class remains active for smooth transition. 
        */}
        <div 
          className="relative z-20 min-h-[400vh] transition-colors duration-1000 ease-in-out"
          style={{ backgroundColor: scrolled ? COLOR_DEEP_TIDE : COLOR_LIGHT_BEIGE }}
        >

          {/* Navigation (z-50) */}
          <nav className={`fixed top-0 left-0 right-0 z-50
                           transition-colors duration-1000 ease-in-out
                           ${scrolled 
                               ? `border-b border-[${COLOR_LIGHT_BEIGE}]/50 bg-[${COLOR_DEEP_TIDE}]` 
                               : `border-b border-[${COLOR_MUTED_SAGE}] bg-[${COLOR_LIGHT_BEIGE}]`
                           }`}>
              
              {/* Inner Container */}
              <div className="flex items-center justify-between p-6 mx-auto max-w-7xl">
                  
                  {/* Left Element: Placeholder */}
                  <div className="text-3xl cursor-pointer">
                      <span className="md:hidden">☰</span>
                      <span className="hidden md:inline-block text-transparent pointer-events-none">☰</span>
                  </div>
                  
                  {/* Center Element: Desktop Links */}
                  <ul className={`hidden md:flex flex-1 justify-center space-x-10 text-xl tracking-wider ${cinzelClassName}`}>
                      {navLinks.map((link) => (
                          <li key={link.name}>
                              <a 
                                  href={link.href} 
                                  className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300 
                                              ${link.isActive ? `border-b-2 border-current` : ''} 
                                              ${scrolled ? `text-[${COLOR_LIGHT_BEIGE}]` : `text-[${COLOR_DEEP_TIDE}]`}`}
                              >
                                  {link.name}
                              </a>
                          </li>
                      ))}
                  </ul>
                  
                  {/* Right Element: Placeholder */}
                  <div className="text-3xl cursor-pointer">
                      <span className="md:hidden"></span> 
                      <span className="hidden md:inline-block text-transparent pointer-events-none">☰</span>
                  </div>
              </div>
          </nav>

          {/* 1. Hero Section (Initial View) */}
          <section className="relative h-screen flex flex-col items-center justify-center text-center">
            
            {/* Primary hero elements (Mireaux + Compass) */}
            <div className={`absolute inset-0 flex flex-col items-center justify-center 
                            transition-all duration-1000 ease-in-out z-30
                            ${scrolled 
                                ? 'transform scale-[0.3] translate-y-[-45vh] lg:translate-y-[-40vh] opacity-100' 
                                : 'transform scale-100 translate-y-0 opacity-100'
                            }`}>

                {/* Upper Mireaux Text */}
                <h1 className={`text-[20vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
                                transition-colors duration-1000 ease-in-out z-20 absolute 
                                ${cinzelClassName}
                                ${scrolled 
                                    ? `text-[${COLOR_LIGHT_BEIGE}]/30 -translate-y-1/2` 
                                    : `text-[${COLOR_DEEP_TIDE}]/30 -translate-y-[55%]`
                                }`}>
                  MIREAUX
                </h1>

                {/* Lower Mireaux Text */}
                <h1 className={`text-[20vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
                                transition-colors duration-1000 ease-in-out z-20 absolute 
                                ${cinzelClassName}
                                ${scrolled 
                                    ? `text-[${COLOR_LIGHT_BEIGE}]/70 translate-y-1/2`
                                    : `text-[${COLOR_DEEP_TIDE}]/70 translate-y-[55%]`
                                }`}>
                  MIREAUX
                </h1>

                {/* Compass */}
                <div className={`transition-all duration-1000 ease-in-out relative z-40 
                                w-[400px] h-[400px] lg:w-[500px] lg:h-[500px]`}>
                  <img
                    src={compassImage}
                    alt="Compass"
                    className="w-full h-full object-contain"
                    onError={(e) => { e.currentTarget.src = `https://placehold.co/500x500/${COLOR_DEEP_TIDE.substring(1)}/${COLOR_LIGHT_BEIGE.substring(1)}/png?text=COMPASS`; }} 
                  />
                </div>
            </div>

            {/* Tagline - Fades out on scroll */}
            <p className={`absolute bottom-[10vh] text-2xl tracking-widest transition-opacity duration-500 ease-in-out z-40
                          ${playfairClassName}
                          ${scrolled ? 'opacity-0' : `opacity-100 text-[${COLOR_DEEP_TIDE}]`}`}>
              ELEGANCE MEETS ESCAPE
            </p>
          </section>

          {/* 2. Scrolled Content Section (Dark BG) - First section of the content flow */}
          <section className={`relative min-h-screen flex flex-col items-center justify-end p-8 pb-20
                                transition-opacity duration-500 ease-in-out 
                                ${scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            
            {/* Third Mireaux Text (Responsive Background Title) */}
            <h1 className={`absolute top-10 md:top-20 right-0 left-0 text-center
                            text-[25vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
                            ${cinzelClassName} text-[${COLOR_LIGHT_BEIGE}]/10 pointer-events-none z-0
                            ${scrolled ? 'slide-in-bottom' : ''}`}>
                MIREAUX
            </h1>

            <div className="max-w-4xl text-center text-[${COLOR_LIGHT_BEIGE}] relative z-10 mt-40"> 
              {/* New content appearing on scroll */}
              <h2 className={`text-4xl font-normal tracking-wide uppercase ${playfairClassName} mb-4`}> 
                CURATING JOURNEYS THAT TRANSCEND THE ORDINARY
              </h2>
              <p className={`text-xl ${interClassName} mb-12`}>
                DISCOVER THE ART OF TRAVEL WITH MIREAUX.
              </p>
              <div className="flex flex-col md:flex-row gap-6 justify-center">
                <button className={`px-10 py-4 border border-[${COLOR_LIGHT_BEIGE}] text-lg tracking-wider rounded-lg
                                   hover:bg-[${COLOR_SEA_SAGE}] hover:text-white transition duration-300`}>
                  START YOUR JOURNEY
                </button>
                <button className={`px-10 py-4 border border-[${COLOR_LIGHT_BEIGE}] text-lg tracking-wider rounded-lg
                                   hover:bg-[${COLOR_SEA_SAGE}] hover:text-white transition duration-300`}>
                  EXPLORE DESTINATIONS
                </button>
              </div>
            </div>
          </section>

          {/* 3. Mission & Vision - Light Beige Background */}
          <section id="mission" className={`py-24 px-8 bg-[${COLOR_LIGHT_BEIGE}] text-[${COLOR_DEEP_TIDE}]`}>
            <div className="max-w-6xl mx-auto">
                <div className="grid md:grid-cols-2 gap-12">
                    {/* Mission Card */}
                    <div className="text-center p-8 border border-[${COLOR_MUTED_SAGE}] rounded-lg">
                        <h3 className={`text-3xl font-bold ${playfairClassName} mb-4`}>Mission</h3>
                        <p className={`text-lg ${interClassName} leading-relaxed`}>
                            To craft unforgettable journeys that blend luxury, authenticity, and cultural depth, ensuring every client experiences travel as both a privilege and a personal transformation.
                        </p>
                    </div>
                    {/* Vision Card */}
                    <div className="text-center p-8 border border-[${COLOR_MUTED_SAGE}] rounded-lg">
                        <h3 className={`text-3xl font-bold ${playfairClassName} mb-4`}>Vision</h3>
                        <p className={`text-lg ${interClassName} leading-relaxed`}>
                            To become a global symbol of refined travel artistry, inspiring travelers to embrace the world with elegance, mindfulness, and wonder.
                        </p>
                    </div>
                </div>
            </div>
          </section>

          {/* 4. Signature Experiences (Service Preview) - Light Beige Background */}
          <section id="services" className={`py-24 px-8 bg-[${COLOR_LIGHT_BEIGE}] text-[${COLOR_DEEP_TIDE}]`}>
            <div className="max-w-7xl mx-auto text-center">
              <h2 className={`text-5xl font-light ${playfairClassName} mb-4`}>Our Signature Journeys</h2>
              <p className={`text-xl ${interClassName} mb-16`}>
                Every Mireaux itinerary is built on balance — quiet opulence, deep authenticity, and effortless design.
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                <ServiceCard 
                  title="Luxury Getaways" 
                  description="Escapes crafted with refined simplicity — villas, private retreats, and the art of doing nothing beautifully." 
                  imagePrompt="Minimalist Villa Interior"
                />
                <ServiceCard 
                  title="Cultural Immersion Tours" 
                  description="Discover heritage through artisans, food, and story — genuine connection in every encounter." 
                  imagePrompt="Artisan Workshop Hands"
                />
                <ServiceCard 
                  title="Private Island Escapes" 
                  description="Serenity found at the edges of the world — where time slows and luxury finds silence." 
                  imagePrompt="Secluded Tropical Beach"
                />
                <ServiceCard 
                  title="Romance Journeys" 
                  description="Tailored honeymoons and intimate escapes that celebrate stillness, connection, and beauty." 
                  imagePrompt="Couple Watching Sunset"
                />
              </div>
            </div>
          </section>

          {/* 5. Featured Destinations (Gallery Preview) - Muted Sage Background */}
          <section id="gallery" className={`py-24 px-8 bg-[${COLOR_MUTED_SAGE}] text-[${COLOR_DEEP_TIDE}]`}>
            <div className="max-w-7xl mx-auto text-center">
              <h2 className={`text-5xl font-light ${playfairClassName} mb-4`}>Moments from Around the World</h2>
              <p className={`text-xl ${interClassName} mb-16`}>
                A glimpse into the world through Mireaux’s eyes.
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <GalleryImage imagePrompt="Beige Coastal Villa Serene Horizon" />
                <GalleryImage imagePrompt="Deep Teal Cityscape Dusk Warm Lights" />
                <GalleryImage imagePrompt="Drift Sand Mountain Minimalist Retreat" />
                <GalleryImage imagePrompt="Sage Green Vineyard Misty Morning" />
              </div>
              <button className={`mt-16 px-12 py-4 border-2 border-[${COLOR_DEEP_TIDE}] text-xl tracking-wider rounded-lg
                                   bg-transparent text-[${COLOR_DEEP_TIDE}] hover:bg-[${COLOR_DEEP_TIDE}] hover:text-white transition duration-300`}>
                  View Gallery
              </button>
            </div>
          </section>

          {/* 6. Brand Philosophy (Quote Section) - Light Beige Background */}
          <section className={`py-32 px-8 bg-[${COLOR_LIGHT_BEIGE}] text-[${COLOR_DEEP_TIDE}]`}>
            <div className="max-w-4xl mx-auto text-center">
                <p className={`text-3xl md:text-4xl italic ${playfairClassName} font-light mb-4`}>
                    “True luxury is not in how far you travel, but in how deeply you experience.”
                </p>
                <p className={`text-xl font-medium ${interClassName}`}>
                    — The Mireaux Philosophy
                </p>
            </div>
          </section>

          {/* 7. Call to Action (CTA) - Deep Tide Background */}
          <section id="cta" className={`py-24 px-8 bg-[${COLOR_DEEP_TIDE}] text-[${COLOR_LIGHT_BEIGE}]`}>
            <div className="max-w-4xl mx-auto text-center">
                <h2 className={`text-5xl font-bold ${playfairClassName} mb-4`}>Begin Your Story with Mireaux</h2>
                <p className={`text-xl ${interClassName} mb-12`}>
                    Let us create your next journey — where every detail speaks softly, yet leaves a lasting impression.
                </p>
                <div className="flex flex-col md:flex-row gap-6 justify-center">
                    <button className={`px-10 py-4 border border-[${COLOR_LIGHT_BEIGE}] text-lg tracking-wider rounded-lg
                                        hover:bg-[${COLOR_SEA_SAGE}] hover:border-[${COLOR_SEA_SAGE}] hover:text-white transition duration-300`}>
                        Plan with Mireaux
                    </button>
                    <button className={`px-10 py-4 border border-[${COLOR_LIGHT_BEIGE}] text-lg tracking-wider rounded-lg
                                        hover:bg-[${COLOR_SEA_SAGE}] hover:border-[${COLOR_SEA_SAGE}] hover:text-white transition duration-300`}>
                        Contact Us
                    </button>
                </div>
            </div>
          </section>

          {/* 8. Footer - Sea Sage Green Background */}
          <footer className={`py-12 px-8 bg-[${COLOR_SEA_SAGE}] text-[${COLOR_LIGHT_BEIGE}]`}>
            <div className="max-w-7xl mx-auto text-center md:flex md:justify-between md:items-center">
                <p className={`${interClassName} text-sm`}>
                    Mireaux Travel © 2025 | Curated Luxury Journeys
                </p>
                <div className="mt-4 md:mt-0 text-lg">
                    <span className="mr-4">Follow us:</span>
                    <a href="#" className="mx-2 hover:text-white transition duration-300">Instagram</a>
                    <a href="#" className="mx-2 hover:text-white transition duration-300">Facebook</a>
                    <a href="#" className="mx-2 hover:text-white transition duration-300">LinkedIn</a>
                </div>
            </div>
          </footer>
          
        </div> {/* End of Main content wrapper */}
      </div> {/* End of Main container */}
    </>
  );
};

export default LandingPage;
