"use client";
import React, { useEffect, useRef, useState } from 'react';
// We use custom logic to load fonts and authentication, as 'next/font/google'
// is not supported in this environment, but the font classes are preserved.

// --- Color Palette Constants ---
const COLOR_PRIMARY_DARK = '#576F6D'; // Main Background (Deep Teal/Sea Sage)
const COLOR_PRIMARY_LIGHT = '#D8D2C6'; // Main Text/Border/Accent (Light Stone)
const COLOR_ACCENT_LIGHT = '#CED6D7'; // Secondary Accent/Placeholder
const COLOR_LIGHT_BEIGE = '#F0EFE6'; // New Section Background (Linen Beige)
const COLOR_DEEP_TIDE = '#405A5C'; // New Section Text Color (Deep Tide Green)
const COLOR_SAGE_ACCENT = '#5F7E7B'; // New CTA Background/Accent (Muted Sage)

// --- Firebase Initialization (Required for Canvas) ---
// Global variables are provided by the canvas environment
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initialAuthToken : null;

// Helper function to inject external fonts via CSS @import
const LoadFonts: React.FC = () => (
    <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Playfair+Display:wght@400;500&family=Inter:wght@400&display=swap');
        
        /* Font class mappings */
        .font-cinzel { font-family: 'Cinzel Decorative', serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-inter { font-family: 'Inter', sans-serif; }
        
        /* Custom CSS for the subtle bounce animation (Hero Scroll) */
        @keyframes bounce {
            0%, 100% {
                transform: translateY(-5%);
                animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
            }
            50% {
                transform: translateY(0);
                animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
            }
        }
        .animate-bounce {
            animation: bounce 1.5s infinite;
        }

        /* Custom CSS for the text entrance animation (Scroll Down) */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px); /* start slightly lower */
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fadeInUp {
            animation: fadeInUp 0.8s ease-out forwards;
        }
    `}} />
);

// Font class names based on CSS imports
const cinzelClassName = 'font-cinzel'; 
const playfairClassName = 'font-playfair'; 
const interClassName = 'font-inter';


// Component for the Team Member Card (minimalistic portrait)
const TeamMemberCard: React.FC<{ name: string; title: string; index: number }> = ({ name, title, index }) => {
    // Generates a simple placeholder image for the team member
    const placeholderUrl = `https://placehold.co/300x400/${COLOR_ACCENT_LIGHT.substring(1)}/${COLOR_PRIMARY_DARK.substring(1)}/png?text=${name.split(' ')[0]}`;
    return (
        <div className="flex flex-col items-center space-y-3 text-center">
            <div className="w-full h-64 overflow-hidden rounded-md bg-[#CED6D7]/40 shadow-lg">
                <img 
                    src={placeholderUrl} 
                    alt={name} 
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition duration-500"
                    // Fallback in case image is not found
                    onError={(e) => { e.currentTarget.src = placeholderUrl; }}
                />
            </div>
            <p className={`text-xl text-white ${playfairClassName}`}>{name}</p>
            <p className="text-sm text-[#D8D2C6]/80">{title}</p>
        </div>
    );
};

// --- Animated Section Component using Intersection Observer ---
const AnimatedSection: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ children, className, delay = 0 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const domRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                // If the element enters the viewport, set it to visible and stop observing
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            // Options: Check when 10% of the element is visible
            threshold: 0.1,
            // Root margin allows us to start observing before the element hits the bottom of the viewport
            rootMargin: '0px 0px -50px 0px' 
        });

        if (domRef.current) {
            observer.observe(domRef.current);
        }

        return () => {
            if (domRef.current) {
                // eslint-disable-next-line react-hooks/exhaustive-deps
                observer.unobserve(domRef.current);
            }
        };
    }, []);

    // Outer div for layout and positioning (maintains original classes)
    return (
        <div
            className={className || ''}
            ref={domRef}
        >
            {/* Inner div handles the animation and initial hidden state */}
            <div
                className={isVisible ? 'animate-fadeInUp' : 'opacity-0'}
                style={{ 
                    transitionDelay: `${delay}ms` 
                }}
            >
                {children}
            </div>
        </div>
    );
};

// --- THE COMPONENT (Renamed to Page as requested) ---
const Page: React.FC = () => {
    // Ref to target the scroll destination (Section One content)
    const contentRef = useRef<HTMLDivElement>(null);
    // New state for scroll position, used for the parallax effect
    const [scrollOffset, setScrollOffset] = useState(0); 

    // 1. Initialize Firebase and authenticate (Required for the environment)
    useEffect(() => {
        // Only import if required to prevent initialization errors in static environments
        import('firebase/app').then(firebase => {
            import('firebase/auth').then(authModule => {
                try {
                    if (!firebaseConfig || !Object.keys(firebaseConfig).length) {
                        return;
                    }

                    const app = firebase.initializeApp(firebaseConfig);
                    const auth = authModule.getAuth(app);

                    const authenticate = async () => {
                        try {
                            if (initialAuthToken) {
                                await authModule.signInWithCustomToken(auth, initialAuthToken);
                            } else {
                                await authModule.signInAnonymously(auth);
                            }
                        } catch (error) {
                            console.error("Firebase Auth Error:", error);
                        }
                    };
                    authenticate();
                } catch (initError) {
                    console.error("Firebase Initialization Error:", initError);
                }
            });
        });
    }, []);
    
    // 2. Scroll effect handler for parallax
    useEffect(() => {
        const handleScrollEffect = () => {
            // Only update offset for the top section (e.g., first 800px of scroll)
            // to avoid extreme movement deeper in the page.
            const newScrollY = window.scrollY;
            if (newScrollY < 800) { 
                setScrollOffset(newScrollY);
            } else {
                setScrollOffset(800); 
            }
        };

        window.addEventListener('scroll', handleScrollEffect);
        return () => window.removeEventListener('scroll', handleScrollEffect);
    }, []);

    // Function to handle smooth scrolling to the main content area
    const handleScroll = () => {
        if (contentRef.current) {
            window.scrollTo({
                top: contentRef.current.offsetTop - 50, // scroll slightly above the content start
                behavior: 'smooth'
            });
        }
    };

    // Mock path for the image
    const coralImage = "/coral.png";

    return (
        <>
            <LoadFonts />
            {/* Apply Inter as the default/base font class for the entire page body */}
            <div className={`min-h-screen bg-[#576F6D] text-[#D8D2C6] ${interClassName}`}>
                
                {/* Navigation - Uses md:justify-center to center the links on desktop */}
                <nav className={`flex justify-between items-center p-6 border-b border-[#D8D2C6] mx-auto max-w-7xl md:justify-center ${cinzelClassName}`}>
                    {/* Mobile menu icon - Hidden on desktop (md:hidden) */}
                    <div className="text-3xl cursor-pointer md:hidden">☰</div>
                    {/* Desktop navigation links */}
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        {/* Updated HOME link to navigate to the root path */}
                        <li><a href="/" className="hover:text-white transition duration-300">HOME</a></li>
                        <li><a href="#top" className="text-white border-b-2 border-white pb-1">ABOUT US</a></li>
                        <li><a href="/gallery" className="hover:text-white transition duration-300">GALLERY</a></li>
                        <li><a href="/services" className="hover:text-white transition duration-300">SERVICES</a></li>
                        <li><a href="/contact" className="hover:text-white transition duration-300">CONTACT</a></li>
                    </ul>
                </nav>

                {/* Main section adjusted padding */}
                <main className="relative flex flex-col items-center pt-20 pb-16 px-4">
                    
                    {/* Large "ABOUT" heading - Larger, Behind Coral (z-index: 0) */}
                    <h1 
                        className={`absolute top-32 md:top-24 text-[25vw] lg:text-[20vw] font-bold text-center text-[#D8D2C6]/30 leading-none ${cinzelClassName} z-0`}
                        // Apply slow parallax effect
                        style={{ transform: `translateY(${scrollOffset * 0.15}px)` }}
                    >
                        ABOUT
                    </h1>

                    {/* Coral image placeholder - Larger, Above "ABOUT" (z-index: 10) */}
                    <div 
                        className="absolute top-12 left-1/2 -translate-x-1/2 w-[500px] h-[500px] md:w-[700px] md:h-[700px] flex items-center justify-center z-10"
                        // Apply a slightly faster parallax effect than the text, making it appear closer
                        style={{ transform: `translateY(${scrollOffset * 0.3}px)` }}
                    >
                        <img 
                            src={coralImage} 
                            alt="Coral object placeholder" 
                            className="w-full h-full object-contain opacity-70" // Added opacity for background feel
                            // Fallback in case image is not found
                            onError={(e) => { e.currentTarget.src = `https://placehold.co/700x700/${COLOR_ACCENT_LIGHT.substring(1)}/${COLOR_PRIMARY_DARK.substring(1)}/png?text=CORAL`; }} 
                        />
                        
                        {/* Scroll Down Arrow Button (Minimal) - MOVED INSIDE THE HERO CONTAINER */}
                        <button 
                            onClick={handleScroll}
                            // Positioned absolutely at the bottom center of the image container
                            className="absolute -bottom-20 left-1/2 -translate-x-1/2 z-20 p-3 
                                       text-[#D8D2C6] border-2 border-[#D8D2C6] rounded-full 
                                       hover:border-white hover:text-white transition duration-500 animate-bounce"
                            aria-label="Scroll down to content"
                        >
                            {/* Simple SVG Arrow Icon */}
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                className="h-6 w-6" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                    </div>

                    {/* --- Section One: Introductory Content (Wrapped in AnimatedSection) --- */}
                    <AnimatedSection 
                        className="relative z-10 mt-[600px] max-w-7xl mx-auto px-4 w-full"
                        delay={100} // slight delay for impact
                    >
                        <div ref={contentRef} className="grid md:grid-cols-2 gap-16 w-full">
                            
                            {/* Left Column (Text and Button) */}
                            <div className="flex flex-col space-y-8 text-lg">
                                {/* Subhead - Apply Playfair Display */}
                                <h2 className={`text-3xl font-normal tracking-wide uppercase text-white ${playfairClassName}`}>
                                    THE ART OF TRAVELING BEAUTIFULLY
                                </h2>
                                {/* Body text inherits Inter */}
                                <p>
                                    At Mireaux Travel, we believe luxury isn't just about where you go — it's about
                                    how you experience it.
                                </p>
                                <p>
                                    From private island escapes to bespoke European itineraries, every journey we
                                    design reflects elegance, authenticity, and seamless refinement.
                                </p>
                                <button className="self-start mt-6 px-8 py-3 border border-[#D8D2C6] text-lg tracking-wider
                                                    hover:bg-[#D8D2C6] hover:text-[#576F6D] transition duration-300">
                                    LEARN MORE ABOUT US
                                </button>
                            </div>

                            {/* Right Column (Reflective Text) */}
                            <div className="flex flex-col space-y-8 text-lg md:text-right">
                                {/* Body text inherits Inter */}
                                <p>
                                    Born from the idea of mirer
                                </p>
                                {/* Subhead/Quote - Apply Playfair Display */}
                                <p className={`italic text-2xl ${playfairClassName}`}>
                                    — "to gaze, to reflect" —
                                </p>
                                {/* Body text inherits Inter */}
                                <p>
                                    Mireaux invites you to see the world not as a destination, but as a mirror of
                                    beauty and discovery.
                                </p>
                            </div>
                        </div>
                    </AnimatedSection>
                    
                    {/* --- Section Two: The Mireaux Story (Split Section) --- */}
                    <AnimatedSection 
                        className="mt-40 w-full max-w-7xl mx-auto px-4"
                        delay={50} // slight delay for impact
                    >
                        <section className="grid md:grid-cols-2 gap-16 w-full">
                            
                            {/* Left: Text Block (on a light background) */}
                            <div className={`p-8 bg-[${COLOR_PRIMARY_LIGHT}] text-[${COLOR_PRIMARY_DARK}] rounded-lg flex flex-col justify-center space-y-6 shadow-xl`}>
                                <h2 className={`text-3xl tracking-wide uppercase text-[#576F6D] ${playfairClassName}`}>
                                    A Journey Born from Reflection
                                </h2>
                                <p className="text-lg">
                                    The name **Mireaux** is inspired by the French *mirer* — “to gaze, to reflect.” What began as a vision among a circle of travelers and aesthetes evolved into a philosophy: travel should be as contemplative as it is indulgent.
                                </p>
                                <p className="text-lg">
                                    Every destination we curate is not simply visited — it’s experienced with **intention, grace, and a reverence for quiet luxury.**
                                </p>
                            </div>

                            {/* Right: Muted Studio Photo Placeholder */}
                            <div className="relative w-full h-80 md:h-full min-h-80 overflow-hidden rounded-lg shadow-2xl">
                                <img 
                                    src={`https://placehold.co/800x600/${COLOR_ACCENT_LIGHT.substring(1)}/${COLOR_PRIMARY_DARK.substring(1)}/png?text=Sculptural+Art`} 
                                    alt="Muted studio photo of a travel-related art piece" 
                                    className="w-full h-full object-cover grayscale"
                                    // Fallback in case image is not found
                                    onError={(e) => { e.currentTarget.src = `https://placehold.co/800x600/${COLOR_ACCENT_LIGHT.substring(1)}/${COLOR_PRIMARY_DARK.substring(1)}/png?text=Sculptural+Art`; }} 
                                />
                            </div>
                        </section>
                    </AnimatedSection>

                    {/* --- Section Three: Our Philosophy (Light Background) --- */}
                    <AnimatedSection 
                        className="mt-40 w-full"
                        delay={50} // slight delay for impact
                    >
                        <section className={`bg-[${COLOR_LIGHT_BEIGE}] text-[${COLOR_DEEP_TIDE}] py-20 px-8 border-t border-[${COLOR_SAGE_ACCENT}]`}>
                            <div className="max-w-4xl mx-auto text-center space-y-12">
                                <h2 className={`text-4xl font-normal tracking-wider uppercase ${playfairClassName}`}>
                                    Luxury in Stillness
                                </h2>

                                {/* Quote Block */}
                                <p className={`italic text-3xl md:text-4xl text-center font-light ${playfairClassName}`}>
                                    “True elegance is found not in excess, but in restraint — in moments that breathe.”
                                </p>
                                
                                {/* Body */}
                                <p className="text-xl max-w-3xl mx-auto">
                                    Mireaux believes the finest journeys are those that allow space — for reflection, for connection, for meaning. Our itineraries embody subtle sophistication: minimalist design, cultural immersion, and personalized excellence.
                                </p>
                            </div>
                        </section>
                    </AnimatedSection>


                    {/* --- Section Four: The Experience Makers (Team) --- */}
                    <AnimatedSection 
                        className="mt-40 w-full max-w-7xl mx-auto px-4 text-center"
                        delay={50} // slight delay for impact
                    >
                        <section className="w-full text-center">
                            <h2 className={`text-4xl tracking-wider uppercase text-white mb-16 ${playfairClassName}`}>
                                The People Behind the Craft
                            </h2>
                            
                            <p className="text-lg max-w-3xl mx-auto mb-16 text-[#D8D2C6]/90">
                                Our team of curators, designers, and storytellers share one guiding principle — that every detail tells a story. Together, they compose journeys that feel effortless, intimate, and profoundly human.
                            </p>

                            {/* Team Portraits Grid */}
                            <div className="grid md:grid-cols-3 gap-10">
                                <TeamMemberCard name="Elara Verron" title="Cultural Curator" index={1} />
                                <TeamMemberCard name="Julian Hayes" title="Lead Designer" index={2} />
                                <TeamMemberCard name="Anya Sol" title="Experience Architect" index={3} />
                            </div>
                        </section>
                    </AnimatedSection>
                </main>

                {/* --- Section Five: An Invitation (Closing CTA) --- */}
                <AnimatedSection 
                    className="w-full mt-20"
                    delay={50} // slight delay for impact
                >
                    <section className={`bg-[${COLOR_SAGE_ACCENT}] text-[${COLOR_LIGHT_BEIGE}] py-24`}>
                        <div className="max-w-4xl mx-auto text-center px-4 space-y-10">
                            <p className={`text-4xl italic ${playfairClassName}`}>
                                “Travel beautifully, live deliberately.”
                            </p>
                            <p className="text-xl max-w-2xl mx-auto">
                                Begin your story with Mireaux.
                            </p>
                            <div className="flex justify-center space-x-6 pt-4">
                                <button className={`px-8 py-3 border border-[${COLOR_LIGHT_BEIGE}] text-lg tracking-wider
                                                     hover:bg-[${COLOR_LIGHT_BEIGE}] hover:text-[${COLOR_SAGE_ACCENT}] transition duration-300`}>
                                    Start Your Journey
                                </button>
                                <button className={`px-8 py-3 border border-[${COLOR_LIGHT_BEIGE}] text-lg tracking-wider
                                                     hover:bg-[${COLOR_LIGHT_BEIGE}] hover:text-[${COLOR_SAGE_ACCENT}] transition duration-300`}>
                                    Explore Destinations
                                </button>
                            </div>
                        </div>
                    </section>
                </AnimatedSection>
            </div>
        </>
    );
}

export default Page;
