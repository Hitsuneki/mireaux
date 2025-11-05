"use client";
import React, { useEffect, useRef, useState, useCallback } from 'react';

// --- Color Palette Constants ---
const COLOR_PRIMARY_DARK = '#243231'; // Main Background (Very Dark Teal)
const COLOR_PRIMARY_LIGHT = '#D8D2C6'; // Main Text/Accent (Light Stone)
const COLOR_SAGE_ACCENT = '#576F6D'; // Section Background (Deep Sage/Teal)
const COLOR_GOLD_START = '#f5e4b7'; // Gold Gradient Start
const COLOR_GOLD_END = '#9e8c6e';   // Gold Gradient End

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
        
        /* Custom CSS for the text entrance animation */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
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


// --- Animated Section Component using Intersection Observer ---
const AnimatedSection: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ children, className, delay = 0 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const domRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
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

    return (
        <div
            className={className || ''}
            ref={domRef}
        >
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

// --- Single Service Item (Inner Content) ---
const ServiceItem: React.FC<{ title: string; description: string }> = ({ title, description }) => (
    <div className="py-6 border-b border-white/10 last:border-b-0">
        <h3 className={`text-2xl font-normal text-white mb-1 ${playfairClassName}`}>{title}</h3>
        <p className={`text-md text-[${COLOR_PRIMARY_LIGHT}]/80 ${interClassName}`}>{description}</p>
    </div>
);

// --- Scroll Parallax Section Component (The New Hero) ---
const ParallaxServiceSection: React.FC<{ title: string; subtitle: string; sectionImageUrl: string; items: { title: string; description: string; }[] }> = ({ title, subtitle, sectionImageUrl, items }) => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const [parallaxOffset, setParallaxOffset] = useState(0);

    // Calculate the parallax effect based on scroll position
    const handleScroll = useCallback(() => {
        if (sectionRef.current) {
            const rect = sectionRef.current.getBoundingClientRect();
            // Calculate how far the section top is from the center of the viewport
            const center = window.innerHeight / 2;
            const distanceToCenter = center - (rect.top + rect.height / 2);

            // Apply a small parallax factor (e.g., 0.2)
            setParallaxOffset(distanceToCenter * 0.25);
        }
    }, []);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Initial call to set position
        return () => window.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);


    return (
        <div 
            className="w-full relative py-20 md:py-40 mb-40 overflow-hidden" 
            ref={sectionRef}
        >
            {/* 1. Parallax Background Image */}
            <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-50"
                style={{ 
                    backgroundImage: `url(${sectionImageUrl})`,
                    transform: `translate3d(0, ${parallaxOffset}px, 0)`,
                    filter: 'grayscale(50%) brightness(50%)', // Darken and desaturate for drama
                    zIndex: 0,
                    height: '150%', // Make container taller for seamless movement
                    top: '-25%',
                }}
            >
                {/* Image Placeholder Fallback */}
                <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ 
                        backgroundImage: `url(${sectionImageUrl})`,
                        height: '100%',
                        top: '0%',
                        // Check if placeholder is active (simple check based on content)
                        backgroundColor: sectionImageUrl.includes('placehold.co') ? COLOR_SAGE_ACCENT : 'transparent',
                    }}
                ></div>
            </div>

            {/* 2. Content Container - Relative to keep it above the parallax image */}
            <div className="relative z-10 max-w-7xl mx-auto px-4">
                
                {/* Stunning Title Treatment (Gold Gradient Text) */}
                <AnimatedSection delay={0}>
                    <div className="text-center mb-16">
                        <h2 className={`text-[12vw] md:text-[8vw] lg:text-[6vw] font-bold leading-none ${cinzelClassName} uppercase text-transparent bg-clip-text
                            bg-gradient-to-br from-[${COLOR_GOLD_START}] to-[${COLOR_GOLD_END}] tracking-widest transition-opacity duration-1000`}>
                            {title}
                        </h2>
                        <p className={`text-xl md:text-2xl mt-4 text-[${COLOR_PRIMARY_LIGHT}]/90 ${playfairClassName}`}>
                            {subtitle}
                        </p>
                    </div>
                </AnimatedSection>
                
                {/* Service Items List - Animated */}
                <AnimatedSection className={`p-8 md:p-12 bg-black/50 backdrop-blur-sm rounded-xl border border-[${COLOR_SAGE_ACCENT}]`} delay={500}>
                    <div className="max-w-4xl mx-auto">
                        {items.map((item, index) => (
                            <ServiceItem key={index} title={item.title} description={item.description} />
                        ))}
                    </div>
                </AnimatedSection>
            </div>
        </div>
    );
};

// --- SERVICE LIST DATA (Updated with unique section images) ---
const signatureJourneys = {
    title: "Signature Journeys",
    subtitle: "The heart of Mireaux — handcrafted itineraries built on elegance and refinement.",
    sectionImageUrl: "https://placehold.co/1200x800/324a4d/D8D2C6?text=Venice+Grand+Canal",
    items: [
        { title: "Luxury Getaways", description: "Tailored escapes to private villas, refined retreats, and boutique resorts." },
        { title: "Cultural Immersion Tours", description: "Authentic journeys through local artistry, gastronomy, and heritage." },
        { title: "Private Island Escapes", description: "Exclusive hideaways surrounded by sea and silence. Discreet luxury." },
        { title: "Romance Journeys", description: "Bespoke honeymoon and couple experiences centered on intimacy and elegance." }
    ]
};

const curatedExtensions = {
    title: "Curated Extensions",
    subtitle: "Services designed to complement or refine the core journey, elevating the experience.",
    sectionImageUrl: "https://placehold.co/1200x800/415a5c/D8D2C6?text=Infinity+Pool+Dawn",
    items: [
        { title: "Bespoke Itinerary Design", description: "Every journey is individually crafted, aligned with your personal rhythm and aesthetic." },
        { title: "Luxury Cruise & Yacht Experiences", description: "Private charters where the voyage itself is the tranquil destination." },
        { title: "Wellness & Retreats", description: "Immersive travel blending mindfulness, spa therapy, and nature for renewal." },
        { title: "Gastronomic Expeditions", description: "Curated culinary journeys and chef-led immersions around the world." }
    ]
};

const eliteConcierge = {
    title: "Elite Concierge", 
    subtitle: "Effortless, intimate, and personalized service guaranteed as a form of art.",
    sectionImageUrl: "https://placehold.co/1200x800/506a6c/D8D2C6?text=Private+Jet+Interior",
    items: [
        { title: "Travel Concierge", description: "24/7 luxury assistance for reservations, adjustments, and on-ground coordination." },
        { title: "Private Transfers & Charters", description: "First-class air, yacht, or ground transfers tailored to your schedule and comfort." },
        { title: "Event & Celebration Travel", description: "Destination events executed with discretion and artistry." },
        { title: "Art & Culture Curations", description: "Private gallery tours and exclusive cultural events arranged for Mireaux clients." }
    ]
};

const bespokeCollection = {
    title: "Bespoke Collection", 
    subtitle: "Reserved for those seeking the rarest and most personal experiences. By special request.",
    sectionImageUrl: "https://placehold.co/1200x800/60787a/D8D2C6?text=Mountain+Vista+Hut",
    items: [
        { title: "The Atelier Experience", description: "Collaborate with curators to design a one-of-a-kind journey — no templates, no limits." },
        { title: "Philanthropic Voyages", description: "Travel integrated with conservation, education, and community initiatives." },
        { title: "Seasonal Signature Journeys", description: "Limited-edition trips tied to natural phenomena or global events." }
    ]
};

// --- THE SERVICES COMPONENT ---
const ServicesPage: React.FC = () => {
    // 1. Initialize Firebase and authenticate
    useEffect(() => {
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

    return (
        <>
            <LoadFonts />
            <div className={`min-h-screen bg-[${COLOR_PRIMARY_DARK}] text-[${COLOR_PRIMARY_LIGHT}] ${interClassName}`}>
                
                {/* Navigation Bar */}
                <nav className={`sticky top-0 z-40 flex justify-between items-center p-6 border-b border-[${COLOR_SAGE_ACCENT}] bg-[${COLOR_PRIMARY_DARK}]/95 backdrop-blur-sm mx-auto max-w-7xl md:justify-center ${cinzelClassName}`}>
                    <div className="text-3xl cursor-pointer md:hidden">☰</div>
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        <li><a href="/" className="hover:text-white transition duration-300">HOME</a></li>
                        <li><a href="#" className="hover:text-white transition duration-300">ABOUT US</a></li>
                        <li><a href="#" className="hover:text-white transition duration-300">GALLERY</a></li>
                        <li><a href="#" className="text-white border-b-2 border-white pb-1">SERVICES</a></li>
                        <li><a href="#" className="hover:text-white transition duration-300">CONTACT</a></li>
                    </ul>
                </nav>
                
                {/* Main Content */}
                <main className="relative flex flex-col items-center pt-10 pb-40">
                    
                    {/* Page Introduction */}
                    <AnimatedSection delay={50} className="mb-40 max-w-5xl text-center px-4">
                        <h1 className={`text-6xl font-normal tracking-wide uppercase text-white mb-6 ${playfairClassName}`}>
                            The Art of Bespoke Travel
                        </h1>
                        <p className={`text-xl text-[${COLOR_PRIMARY_LIGHT}]/80 ${interClassName}`}>
                            Mireaux crafts journeys centered on intimacy, elegance, and deep cultural immersion, spanning from signature escapes to bespoke, no-limits explorations.
                        </p>
                    </AnimatedSection>

                    {/* Scroll Progress Bar - Placed lower to avoid collision with sticky nav */}
                    {/* Removing ScrollProgress to prevent visual conflict with Parallax effects, but keeping the concept commented out if needed later. */}
                    {/* <ScrollProgress /> */}

                    {/* Service Sections with Parallax Heroes */}
                    <div className="w-full">
                        <ParallaxServiceSection {...signatureJourneys} />
                        <ParallaxServiceSection {...curatedExtensions} />
                        <ParallaxServiceSection {...eliteConcierge} />
                        <ParallaxServiceSection {...bespokeCollection} />
                    </div>

                    {/* Closing CTA Section */}
                    <AnimatedSection 
                        className="w-full mt-40"
                        delay={50}
                    >
                        <section className={`bg-[${COLOR_SAGE_ACCENT}] text-[${COLOR_PRIMARY_LIGHT}] py-24`}>
                            <div className="max-w-4xl mx-auto text-center px-4 space-y-10">
                                <p className={`text-4xl italic ${playfairClassName}`}>
                                    “Travel beautifully, live deliberately.”
                                </p>
                                <p className="text-xl max-w-2xl mx-auto">
                                    Begin your story with Mireaux — access our full collection of bespoke travel.
                                </p>
                                <div className="flex justify-center flex-wrap gap-4 pt-4">
                                    <a 
                                        href="#" 
                                        role="button"
                                        className={`px-8 py-3 border border-white text-white text-lg tracking-wider
                                                     hover:bg-white hover:text-[${COLOR_PRIMARY_DARK}] transition duration-300`}>
                                        Start Your Journey
                                    </a>
                                    <a 
                                        href="#" 
                                        role="button"
                                        className={`px-8 py-3 border border-white text-white text-lg tracking-wider
                                                     hover:bg-white hover:text-[${COLOR_PRIMARY_DARK}] transition duration-300`}>
                                        Explore Destinations
                                    </a>
                                </div>
                            </div>
                        </section>
                    </AnimatedSection>
                </main>
            </div>
        </>
    );
}

export default ServicesPage;
