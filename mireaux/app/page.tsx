"use client";
import React, { useState, useEffect, useCallback } from 'react';
// The following imports assume the 'firebase' package is installed in your project:
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// --- Color Palette Constants (Retained for documentation and non-Tailwind uses) ---
// We will use the literal hex codes directly in the JSX className strings to ensure Tailwind correctly generates the classes.
const COLOR_LIGHT_BEIGE = '#EFEAE3'; // Light background
const COLOR_DEEP_TIDE = '#324545'; // Dark background / Primary text on light BG
const COLOR_MUTED_SAGE = '#576F6D'; // Accent color / Secondary text on light BG
const COLOR_LIGHT_ACCENT = '#D8D2C6'; // Light text/border on dark BG
const COLOR_SEA_SAGE = '#6A8080'; // Button hover color / Footer BG

// --- Firebase Initialization (Required for Canvas) ---
// Global variables are provided by the canvas environment
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// --- Helper Functions and Types ---

// Define types for Navigation Links
interface NavLink {
    name: string;
    href: string;
    isActive: boolean;
}

// Define props for ImageGenerator
interface ImageGeneratorProps {
    prompt: string;
    classes: string;
    alt: string;
    placeholderColor?: string;
}

// Define props for ServiceCard
interface ServiceCardProps {
    title: string;
    description: string;
    imageUrl: string;
}

// Define props for GalleryImage
interface GalleryImageProps {
    imageUrl: string;
    alt: string;
}


// Helper function to inject external fonts via CSS @import
const LoadFonts: React.FC = () => (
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

// Mock class names for font usage
const cinzelClassName = 'font-cinzel'; 
const playfairClassName = 'font-playfair';
const interClassName = 'font-inter';


// --- Helper Component for Image Generation (Service Card) ---
const ImageGenerator: React.FC<ImageGeneratorProps> = ({ prompt, classes, alt, placeholderColor = COLOR_MUTED_SAGE }) => {
    // Explicitly type state variables
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const generateImage = useCallback(async () => {
        setLoading(true);
        const userPrompt = `A stunning, minimalist, high-end travel photo for a luxury brand. Subject: ${prompt}. Use a beige, sage, and deep green color palette.`;
        
        // Define the retry logic function
        const callApiWithBackoff = async (attempt: number = 0): Promise<any> => {
            const MAX_RETRIES = 3;
            const DELAY_MS = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s

            try {
                const payload = {
                    instances: [{ prompt: userPrompt }],
                    parameters: { "sampleCount": 1 }
                };
                const apiKey = ""; 
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`;
                
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    if (attempt < MAX_RETRIES) {
                        await new Promise(resolve => setTimeout(resolve, DELAY_MS));
                        return callApiWithBackoff(attempt + 1);
                    }
                    throw new Error(`API failed after ${MAX_RETRIES} attempts with status ${response.status}`);
                }
                
                return response.json();

            } catch (error) {
                if (attempt < MAX_RETRIES) {
                    await new Promise(resolve => setTimeout(resolve, DELAY_MS));
                    return callApiWithBackoff(attempt + 1);
                }
                throw error;
            }
        };


        try {
            const result = await callApiWithBackoff();

            if (result.predictions && result.predictions.length > 0 && result.predictions[0].bytesBase64Encoded) {
                const base64Image = result.predictions[0].bytesBase64Encoded;
                setImageUrl(`data:image/png;base64,${base64Image}`);
            } else {
                 console.error("Image generation failed:", result);
                 setImageUrl(null); 
            }
        } catch (error) {
            console.error("Error generating image:", error);
            setImageUrl(null);
        } finally {
            setLoading(false);
        }
    }, [prompt]);

    useEffect(() => {
        // Only run on initial mount
        generateImage();
    }, [generateImage]);

    if (loading) {
        return (
            <div className={`flex items-center justify-center ${classes} bg-[${placeholderColor}] animate-pulse`}>
                <p className="text-sm text-white/70">Generating Image...</p>
            </div>
        );
    }

    if (imageUrl) {
        return (
            <img 
                src={imageUrl} 
                alt={alt} 
                className={`object-cover ${classes}`} 
            />
        );
    }

    // Fallback if generation fails
    const placeholderText = encodeURIComponent(prompt.split(' ')[0] + ' ' + (prompt.split(' ')[1] || ''));
    const fallbackUrl = `https://placehold.co/400x300/${placeholderColor.substring(1)}/${COLOR_LIGHT_BEIGE.substring(1)}/png?text=${placeholderText}`;

    return (
        <img 
            src={fallbackUrl} 
            alt={alt} 
            className={`object-cover ${classes}`} 
        />
    );
};


// --- Service Card Component (Uses actual images from /categories) ---
const ServiceCard: React.FC<ServiceCardProps> = ({ title, description, imageUrl }) => (
    <div className="bg-white/50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition duration-500 transform hover:-translate-y-1">
        <img 
            src={imageUrl} 
            alt={title} 
            className="w-full h-48 mb-4 rounded-lg object-cover"
            onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.src = `https://placehold.co/600x400/${COLOR_MUTED_SAGE.substring(1)}/${COLOR_LIGHT_BEIGE.substring(1)}/png?text=${encodeURIComponent(title)}`;
            }}
        />
        <h3 className={`text-xl font-semibold ${playfairClassName} mb-2`}>{title}</h3>
        <p className={`text-base ${interClassName}`}>{description}</p>
    </div>
);


// --- Gallery Image Component (Uses actual images from /gallery) ---
const GalleryImage: React.FC<GalleryImageProps> = ({ imageUrl, alt }) => (
    <div className="rounded-xl overflow-hidden shadow-xl hover:shadow-2xl transition duration-500 transform hover:scale-[1.02]">
        <img
            src={imageUrl}
            alt={alt}
            className="w-full h-64 md:h-80 object-cover"
            onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.src = `https://placehold.co/400x550/${COLOR_DEEP_TIDE.substring(1)}/${COLOR_LIGHT_BEIGE.substring(1)}/png?text=${encodeURIComponent(alt)}`;
            }}
        />
    </div>
);


// --- LANDING PAGE COMPONENT ---
const LandingPage: React.FC = () => {
    // Explicitly type state variables
    const [scrolled, setScrolled] = useState<boolean>(false);
    const [firebaseReady, setFirebaseReady] = useState<boolean>(false);

    // 1. Handle Scroll State for Hero Animation
    useEffect(() => {
        const handleScroll = () => {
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

    // 2. Initialize Firebase and Authenticate
    useEffect(() => {
        let app, auth;
        try {
            if (!firebaseConfig || !Object.keys(firebaseConfig).length) {
                console.warn("Firebase configuration is missing or empty.");
                setFirebaseReady(true); 
                return;
            }

            app = initializeApp(firebaseConfig);
            auth = getAuth(app);
            // const db = getFirestore(app); // Not needed yet, but keeping for reference

            const authenticate = async () => {
                try {
                    if (initialAuthToken) {
                        await signInWithCustomToken(auth, initialAuthToken);
                    } else {
                        await signInAnonymously(auth);
                    }
                    setFirebaseReady(true);
                    // console.log("Firebase auth successful. App ID:", appId);
                } catch (error) {
                    console.error("Firebase Auth Error:", error);
                }
            };
            authenticate();
        } catch (initError) {
             // Catch error if initializeApp fails (e.g., if module imports truly fail at runtime)
            console.error("Firebase Initialization Error (Did you run 'npm install firebase'?):", initError);
            setFirebaseReady(true);
        }
    }, []);

    // Mock paths for standard <img> tags
    const compassImage = `/compass.png  `;
    
    // Navigation Links data (typed as NavLink[])
    const navLinks: NavLink[] = [
        { name: 'HOME', href: '#top', isActive: true }, 
        { name: 'ABOUT US', href: '/about', isActive: false }, 
        { name: 'GALLERY', href: '/gallery', isActive: false },
        { name: 'SERVICES', href: '/services', isActive: false },
        { name: 'CONTACT', href: '/contact', isActive: false },
    ];


    return (
        <>
            <LoadFonts /> {/* Inject font styles and custom animation */}
            
            {/* Main container with global font and dynamic background color */}
            <div id="top" className={`relative min-h-[400vh] ${interClassName}`}>
                
                {/* Main content wrapper - This will handle the background color transition */}
                <div className={`relative z-20 min-h-[400vh] transition-colors duration-1000 ease-in-out
                            ${scrolled ? `bg-[#324545]` : `bg-[#EFEAE3]`}`}> {/* FIXED: bg-[] uses literal hex codes */}

                    {/* Navigation (z-50) */}
                    <nav className={`fixed top-0 left-0 right-0 z-50
                                transition-colors duration-1000 ease-in-out
                                ${scrolled 
                                    ? `border-b border-[#D8D2C6]/50 bg-[#324545]` // FIXED: border-[] and bg-[] uses literal hex codes
                                    : `border-b border-[#D8D2C6]/50 bg-[#EFEAE3]` // FIXED: border-[] and bg-[] uses literal hex codes
                                }`}>
                            
                        <div className="flex items-center justify-between p-6 mx-auto max-w-7xl">
                            
                            {/* Left Element: Logo or Placeholder */}
                            <a href="#top" className={`text-2xl font-bold ${cinzelClassName} transition-colors duration-300
                                ${scrolled ? `text-[#D8D2C6]` : `text-[#324545]`}`}> {/* FIXED: text-[] uses literal hex codes */}
                                MIREAUX
                            </a>
                            
                            {/* Center Element: Desktop Links */}
                            <ul className={`hidden md:flex flex-1 justify-center space-x-10 text-xl tracking-wider ${cinzelClassName}`}>
                                {navLinks.map((link) => (
                                    <li key={link.name}>
                                        <a 
                                            href={link.href} 
                                            className={`hover:text-white transition duration-300 
                                                        ${link.isActive ? 'border-b-2 border-current' : ''} 
                                                        ${scrolled 
                                                            ? `text-[#D8D2C6] hover:text-white` // FIXED: text-[] uses literal hex codes
                                                            : `text-[#576F6D] hover:text-[#324545]` // FIXED: text-[] uses literal hex codes
                                                        }`}
                                        >
                                            {link.name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            
                            {/* Right Element: Booking Button */}
                            <button className={`hidden md:block px-4 py-2 text-sm tracking-wider rounded-full border 
                                                transition-all duration-300 
                                                ${scrolled 
                                                    ? `border-[#D8D2C6] text-[#D8D2C6] hover:bg-[#6A8080] hover:border-[#6A8080]` // FIXED: uses literal hex codes
                                                    : `border-[#324545] text-[#324545] hover:bg-[#576F6D] hover:text-white` // FIXED: uses literal hex codes
                                                }`}>
                                BOOK NOW
                            </button>
                            
                            {/* Mobile Menu Icon */}
                            <div className={`md:hidden text-3xl cursor-pointer ${scrolled ? `text-[#D8D2C6]` : `text-[#576F6D]`}`}> {/* FIXED: text-[] uses literal hex codes */}
                                ☰
                            </div>
                        </div>
                    </nav>

                    {/* 1. Hero Section (H-Screen, Fixed Background transition) */}
                    <section className="relative h-screen flex flex-col items-center justify-center text-center">
                        
                        {/* Container for the primary hero elements (Mireaux + Compass) - Scrolls up and shrinks */}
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
                                                ? `text-[#D8D2C6]/30 -translate-y-1/2` // FIXED: text-[] uses literal hex codes
                                                : `text-[#576F6D]/30 -translate-y-[55%]` // FIXED: text-[] uses literal hex codes
                                                }`}>
                                MIREAUX
                            </h1>

                            {/* Lower Mireaux Text */}
                            <h1 className={`text-[20vw] lg:text-[15vw] font-bold leading-none select-none whitespace-nowrap
                                            transition-colors duration-1000 ease-in-out z-20 absolute 
                                            ${cinzelClassName}
                                            ${scrolled 
                                                ? `text-[#D8D2C6]/70 translate-y-1/2` // FIXED: text-[] uses literal hex codes
                                                : `text-[#576F6D]/70 translate-y-[55%]` // FIXED: text-[] uses literal hex codes
                                                }`}>
                                MIREAUX
                            </h1>

                            {/* Compass - Centered between the Mireaux texts, on top */}
                            <div className={`transition-all duration-1000 ease-in-out relative z-40 
                                            w-[400px] h-[400px] lg:w-[500px] lg:h-[500px]`}>
                                <img
                                    src={compassImage}
                                    alt="Mireaux Logo Compass"
                                    className="w-full h-full object-contain"
                                    // Event typing for TSX
                                    onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => { 
                                        (e.currentTarget as HTMLImageElement).src = `https://placehold.co/500x500/${COLOR_DEEP_TIDE.substring(1)}/${COLOR_LIGHT_ACCENT.substring(1)}/png?text=MIREAUX`; 
                                    }} 
                                />
                            </div>
                        </div>

                        {/* Tagline - Fades out on scroll */}
                        <p className={`absolute bottom-[10vh] text-2xl tracking-widest transition-opacity duration-500 ease-in-out z-40
                                    ${playfairClassName}
                                    ${scrolled ? 'opacity-0' : `opacity-100 text-[#576F6D]`}`}> {/* FIXED: text-[] uses literal hex codes */}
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
                                            ${cinzelClassName} text-[#D8D2C6]/10 pointer-events-none z-0
                                            ${scrolled ? 'slide-in-bottom' : ''}`}> {/* FIXED: text-[] uses literal hex codes */}
                            MIREAUX
                        </h1>

                        <div className={`max-w-4xl text-center text-[#D8D2C6] relative z-10 mt-40`}> {/* FIXED: text-[] uses literal hex codes */}
                            {/* New content appearing on scroll */}
                            <h2 className={`text-4xl font-normal tracking-wide uppercase ${playfairClassName} mb-4`}> 
                                CURATING JOURNEYS THAT TRANSCEND THE ORDINARY
                            </h2>
                            <p className={`text-xl ${interClassName} mb-12`}>
                                DISCOVER THE ART OF TRAVEL WITH MIREAUX.
                            </p>
                            <div className="flex flex-col md:flex-row gap-6 justify-center">
                                <button className={`px-10 py-4 border border-[#D8D2C6] text-lg tracking-wider rounded-lg
                                                    hover:bg-[#6A8080] hover:text-white transition duration-300`}> {/* FIXED: border-[] and hover:bg-[] uses literal hex codes */}
                                    START YOUR JOURNEY
                                </button>
                                <button className={`px-10 py-4 border border-[#D8D2C6] text-lg tracking-wider rounded-lg
                                                    hover:bg-[#6A8080] hover:text-white transition duration-300`}> {/* FIXED: border-[] and hover:bg-[] uses literal hex codes */}
                                    EXPLORE DESTINATIONS
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* 3. Mission & Vision - Light Beige Background */}
                    <section id="mission" className={`py-24 px-8 bg-[#EFEAE3] text-[#324545]`}> {/* FIXED: bg-[] and text-[] uses literal hex codes */}
                        <div className="max-w-6xl mx-auto">
                            <div className="grid md:grid-cols-2 gap-12">
                                {/* Mission Card */}
                                <div className={`text-center p-8 border border-[#576F6D] rounded-xl shadow-lg`}> {/* FIXED: border-[] uses literal hex codes */}
                                    <h3 className={`text-3xl font-bold ${playfairClassName} mb-4`}>Mission</h3>
                                    <p className={`text-lg ${interClassName} leading-relaxed`}>
                                        To craft unforgettable journeys that blend luxury, authenticity, and cultural depth, ensuring every client experiences travel as both a privilege and a personal transformation.
                                    </p>
                                </div>
                                {/* Vision Card */}
                                <div className={`text-center p-8 border border-[#576F6D] rounded-xl shadow-lg`}> {/* FIXED: border-[] uses literal hex codes */}
                                    <h3 className={`text-3xl font-bold ${playfairClassName} mb-4`}>Vision</h3>
                                    <p className={`text-lg ${interClassName} leading-relaxed`}>
                                        To become a global symbol of refined travel artistry, inspiring travelers to embrace the world with elegance, mindfulness, and wonder.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. Signature Experiences (Service Preview) - Light Beige Background */}
                    <section id="services" className={`py-24 px-8 bg-[#EFEAE3] text-[#324545]`}> {/* FIXED: bg-[] and text-[] uses literal hex codes */}
                        <div className="max-w-7xl mx-auto text-center">
                            <h2 className={`text-5xl font-light ${playfairClassName} mb-4`}>Our Signature Journeys</h2>
                            <p className={`text-xl ${interClassName} mb-16`}>
                                Every Mireaux itinerary is built on balance — quiet opulence, deep authenticity, and effortless design.
                            </p>
                            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                                <ServiceCard 
                                    title="Luxury Getaways" 
                                    description="Escapes crafted with refined simplicity — villas, private retreats, and the art of doing nothing beautifully." 
                                    imageUrl="/categories/luxury_gateway.jpg"
                                />
                                <ServiceCard 
                                    title="Cultural Immersion Tours" 
                                    description="Discover heritage through artisans, food, and story — genuine connection in every encounter." 
                                    imageUrl="/categories/cultural_immersion_tours.jpg"
                                />
                                <ServiceCard 
                                    title="Private Island Escapes" 
                                    description="Serenity found at the edges of the world — where time slows and luxury finds silence." 
                                    imageUrl="/categories/private_island_escapes.jpg"
                                />
                                <ServiceCard 
                                    title="Romance Journeys" 
                                    description="Tailored honeymoons and intimate escapes that celebrate stillness, connection, and beauty." 
                                    imageUrl="/categories/romance_journeys.jpg"
                                />
                            </div>
                        </div>
                    </section>

                    {/* 5. Featured Destinations (Gallery Preview) - Muted Sage Background */}
                    <section id="gallery" className={`py-24 px-8 bg-[#576F6D] text-[#EFEAE3]`}> {/* FIXED: bg-[] and text-[] uses literal hex codes */}
                        <div className="max-w-7xl mx-auto text-center">
                            <h2 className={`text-5xl font-light ${playfairClassName} mb-4`}>Moments from Around the World</h2>
                            <p className={`text-xl ${interClassName} mb-16`}>
                                A glimpse into the world through Mireaux’s eyes.
                            </p>
                            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <GalleryImage imageUrl="/gallery/aegan_coastline.jpg" alt="Aegean Coastline" />
                                <GalleryImage imageUrl="/gallery/teracotta_city.jpg" alt="Terracotta City" />
                                <GalleryImage imageUrl="/gallery/minimalist_retreat.jpg" alt="Minimalist Retreat" />
                                <GalleryImage imageUrl="/gallery/mountain_vista.jpg" alt="Mountain Vista" />
                            </div>
                            <button className={`mt-16 px-12 py-4 border-2 border-[#EFEAE3] text-xl tracking-wider rounded-xl
                                                bg-transparent text-[#EFEAE3] hover:bg-[#EFEAE3] hover:text-[#576F6D] transition duration-300`}> {/* FIXED: uses literal hex codes */}
                                View Gallery
                            </button>
                        </div>
                    </section>

                    {/* 6. Brand Philosophy (Quote Section) - Light Beige Background */}
                    <section className={`py-32 px-8 bg-[#EFEAE3] text-[#324545]`}> {/* FIXED: bg-[] and text-[] uses literal hex codes */}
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
                    <section id="cta" className={`py-24 px-8 bg-[#324545] text-[#D8D2C6]`}> {/* FIXED: bg-[] and text-[] uses literal hex codes */}
                        <div className="max-w-4xl mx-auto text-center">
                            <h2 className={`text-5xl font-bold ${playfairClassName} mb-4`}>Begin Your Story with Mireaux</h2>
                            <p className={`text-xl ${interClassName} mb-12`}>
                                Let us create your next journey — where every detail speaks softly, yet leaves a lasting impression.
                            </p>
                            <div className="flex flex-col md:flex-row gap-6 justify-center">
                                <button className={`px-10 py-4 border border-[#D8D2C6] text-lg tracking-wider rounded-lg
                                                    hover:bg-[#6A8080] hover:border-[#6A8080] hover:text-white transition duration-300`}> {/* FIXED: uses literal hex codes */}
                                    Plan with Mireaux
                                </button>
                                <button className={`px-10 py-4 border border-[#D8D2C6] text-lg tracking-wider rounded-lg
                                                    hover:bg-[#6A8080] hover:border-[#6A8080] hover:text-white transition duration-300`}> {/* FIXED: uses literal hex codes */}
                                    Contact Us
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* 8. Footer - Sea Sage Green Background */}
                    <footer className={`py-12 px-8 bg-[#6A8080] text-[#EFEAE3]`}> {/* FIXED: bg-[] and text-[] uses literal hex codes */}
                        <div className="max-w-7xl mx-auto text-center md:flex md:justify-between md:items-center">
                            <p className={`${interClassName} text-sm`}>
                                Mireaux Travel © 2025 | Curated Luxury Journeys | App ID: {appId}
                            </p>
                            <div className="mt-4 md:mt-0 text-lg">
                                <a href="#top" className="mx-2 hover:text-white transition duration-300">Instagram</a>
                                <a href="#top" className="mx-2 hover:text-white transition duration-300">Facebook</a>
                                <a href="#top" className="mx-2 hover:text-white transition duration-300">LinkedIn</a>
                            </div>
                        </div>
                    </footer>
                    
                </div> {/* End of Main content wrapper */}
            </div> {/* End of Main container */}
        </>
    );
};

export default LandingPage;
