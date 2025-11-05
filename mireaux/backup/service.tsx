"use client";
import React, { useEffect, useRef, useState, useCallback } from 'react';

// --- Color Palette Constants (UPDATED) ---
const COLOR_LIGHT_BEIGE = '#EFEAE3'; // Main Background
const COLOR_DEEP_TIDE = '#324545';   // Dark Primary (used for text on light bg, and button hovers)
const COLOR_MUTED_SAGE = '#576F6D';  // Accent 1 (used for subtitles, CTA background)
const COLOR_LIGHT_ACCENT = '#D8D2C6';// Light Accent (used for text on dark bg)
const COLOR_SEA_SAGE = '#6A8080';    // Accent 2 (used for navigation hovers)
const COLOR_GOLD_START = '#f5e4b7';  // Gold Gradient Start
const COLOR_GOLD_END = '#9e8c6e';    // Gold Gradient End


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
        /* Custom class for reliable gold text gradient */
        .gold-gradient-text {
            background-image: linear-gradient(to bottom right, ${COLOR_GOLD_START}, ${COLOR_GOLD_END});
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-fill-color: transparent;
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

// --- Single Parallax Service Card Component ---
const ParallaxServiceCard: React.FC<{ title: string; description: string; imageUrl: string; buttonText: string }> = ({ title, description, imageUrl, buttonText }) => {
    const categorySlug = titleToSlug(title);
    const cardRef = useRef<HTMLDivElement>(null);
    const [parallaxOffset, setParallaxOffset] = useState(0);

    // Calculate the parallax effect based on scroll position for this specific card
    const handleScroll = useCallback(() => {
        if (cardRef.current) {
            const rect = cardRef.current.getBoundingClientRect();
            // Calculate how far the card top is from the center of the viewport
            const center = window.innerHeight / 2;
            const distanceToCenter = center - (rect.top + rect.height / 2);

            // Apply a small parallax factor (0.15)
            setParallaxOffset(distanceToCenter * 0.15); 
        }
    }, []);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Initial call to set position
        return () => window.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);

    return (
        <AnimatedSection className="rounded-xl overflow-hidden shadow-2xl shadow-black/50" delay={0}>
            <div 
                className="relative h-[400px] md:h-[600px] w-full flex items-end p-8 md:p-12 text-left" 
                ref={cardRef}
            >
                {/* 1. Parallax Background Image (Darkened for contrast) */}
                <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-50"
                    style={{ 
                        backgroundImage: `url(${imageUrl})`,
                        transform: `translate3d(0, ${parallaxOffset}px, 0)`,
                        filter: 'grayscale(50%) brightness(50%)', 
                        zIndex: 0,
                        height: '150%', // Taller container for seamless movement
                        top: '-25%',
                    }}
                >
                    {/* Placeholder Fallback */}
                    <div 
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ 
                            backgroundColor: imageUrl.includes('placehold.co') ? COLOR_MUTED_SAGE : 'transparent',
                        }}
                    ></div>
                </div>
                
                {/* 2. Content Overlay */}
                <div className="relative z-10 w-full text-white">
                    {/* FIXED: Using custom gold-gradient-text class for reliable title visibility */}
                    <h3 className={`text-4xl md:text-5xl font-bold mb-4 ${cinzelClassName} gold-gradient-text`}>
                        {title}
                    </h3>
                    <p className={`text-lg mb-6 max-w-xl ${interClassName}`}>
                        {description}
                    </p>
                    <a 
                        href={`/services/${categorySlug}`}
                        role="button"
                        className={`inline-block px-8 py-3 border border-white text-white text-lg tracking-wider
                                    bg-white/10 transition duration-300 rounded-lg shadow-md`}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLOR_LIGHT_BEIGE; e.currentTarget.style.color = COLOR_DEEP_TIDE; e.currentTarget.style.borderColor = COLOR_DEEP_TIDE; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'white'; }}
                    >
                        {buttonText}
                    </a>
                </div>
            </div>
        </AnimatedSection>
    );
};


// --- Service Category Container ---
const ServiceCategoryBlock: React.FC<{ title: string; subtitle: string; items: ServiceItemData[] }> = ({ title, subtitle, items }) => (
    <div className="mb-40 w-full">
        <AnimatedSection delay={0} className="text-center mb-24 px-4">
            {/* FIXED: Changed main title color to Deep Tide for high contrast on light beige background */}
            <h2 className={`text-6xl md:text-7xl font-bold leading-none ${cinzelClassName} uppercase tracking-widest transition-opacity duration-1000`}
                style={{ color: COLOR_DEEP_TIDE }}
            >
                {title}
            </h2>
            {/* Subtitle color is Muted Sage, ensuring visibility */}
            <p className={`text-xl md:text-2xl mt-4 text-[${COLOR_MUTED_SAGE}] ${playfairClassName} max-w-3xl mx-auto`}>
                {subtitle}
            </p>
            {/* Gold Gradient Separator retained for elegance */}
            <div className={`w-24 h-1 my-6 mx-auto bg-gradient-to-r from-[${COLOR_GOLD_START}] to-[${COLOR_GOLD_END}] rounded`}></div>
        </AnimatedSection>
        
        {/* The list of individual Parallax Cards */}
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 gap-12">
            {items.map((item, index) => (
                <ParallaxServiceCard key={index} {...item} />
            ))}
        </div>
    </div>
);


// --- SERVICE LIST DATA (Retained) ---
interface ServiceItemData {
    title: string;
    description: string;
    imageUrl: string;
    buttonText: string;
}

// Helper function to convert service title to URL slug
// Maps special cases to match the category page slugs
const titleToSlug = (title: string): string => {
    // Special case mappings
    const specialCases: Record<string, string> = {
        'Luxury Cruise & Yacht Experiences': 'luxury-cruise-yacht-experiences',
        'Private Transfers & Charters': 'private-transfers-charters',
        'Event & Celebration Travel': 'event-celebration-travel',
        'Art & Culture Curations': 'art-culture-curations',
        'Wellness & Retreats': 'wellness-retreats'
    };
    
    if (specialCases[title]) {
        return specialCases[title];
    }
    
    return title
        .toLowerCase()
        .replace(/&/g, '-')
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
};

const serviceCategories: { title: string; subtitle: string; items: ServiceItemData[] }[] = [
    {
        title: "Signature Journeys",
        subtitle: "The heart of Mireaux — handcrafted itineraries built on elegance, authenticity, and seamless refinement.",
        items: [
            { 
                title: "Luxury Getaways", 
                description: "Tailored escapes to private villas, refined retreats, and boutique resorts. Perfectly balanced between leisure and design.", 
                imageUrl: "/categories/luxury_gateway.jpg", 
                buttonText: "Explore Retreats" 
            },
            { 
                title: "Cultural Immersion Tours", 
                description: "Authentic journeys through local artistry, gastronomy, and heritage. Every itinerary curated for connection and meaning.", 
                imageUrl: "/categories/cultural_immersion_tours.jpg", 
                buttonText: "View Tours" 
            },
            { 
                title: "Private Island Escapes", 
                description: "Exclusive hideaways surrounded by sea and silence. Personalized service, discreet luxury, and endless horizons.", 
                imageUrl: "/categories/private_island_escapes.jpg", 
                buttonText: "Book Escape" 
            },
            { 
                title: "Romance Journeys", 
                description: "Bespoke honeymoon and couple experiences centered on intimacy, calm, and timeless elegance.", 
                imageUrl: "/categories/romance_journeys.jpg", 
                buttonText: "Plan Romance" 
            }
        ]
    },
    {
        title: "Curated Extensions",
        subtitle: "Services designed to complement or refine the core journey — the quiet details that elevate the experience and bring stillness.",
        items: [
            { 
                title: "Bespoke Itinerary Design", 
                description: "From concept to return — every journey is individually crafted, aligned with personal rhythm and aesthetic.", 
                imageUrl: "/categories/bespoke_itinerary_design.jpg", 
                buttonText: "Start Design" 
            },
            { 
                title: "Luxury Cruise & Yacht Experiences", 
                description: "Private charters across Mediterranean, Polynesian, or Philippine seas — where the voyage itself is the destination.", 
                imageUrl: "/categories/Luxury_Cruise_&_Yacht_Experiences.jpg", 
                buttonText: "Find Your Yacht" 
            },
            { 
                title: "Wellness & Retreats", 
                description: "Immersive wellness travel blending mindfulness, spa therapy, and nature. Designed for renewal and reflection.", 
                imageUrl: "/categories/wellness_&_retreats.jpg", 
                buttonText: "View Retreats" 
            },
            { 
                title: "Gastronomic Expeditions", 
                description: "Curated culinary journeys — private tastings, vineyard visits, and chef-led immersions around the world.", 
                imageUrl: "/categories/gastronomic_expeditions.jpg", 
                buttonText: "Book Expedition" 
            }
        ]
    },
    {
        title: "Elite Concierge", 
        subtitle: "For clients who value seamlessness and personalization as a form of art, guaranteeing an effortless and intimate experience.",
        items: [
            { 
                title: "Travel Concierge", 
                description: "24/7 luxury assistance for reservations, itinerary adjustments, and on-ground coordination.", 
                imageUrl: "/categories/travel_concierge.jpg", 
                buttonText: "Access Support" 
            },
            { 
                title: "Private Transfers & Charters", 
                description: "First-class air, yacht, or ground transfers tailored to your schedule and comfort.", 
                imageUrl: "/categories/private%20transfers&charters.jpg", 
                buttonText: "Arrange Transfer" 
            },
            { 
                title: "Event & Celebration Travel", 
                description: "Destination weddings, anniversaries, or family gatherings — executed with discretion and artistry.", 
                imageUrl: "/categories/event&celebration_travel.jpg", 
                buttonText: "Plan Event" 
            },
            { 
                title: "Art & Culture Curations", 
                description: "Private gallery tours, artist studio visits, or cultural events arranged exclusively for Mireaux clients.", 
                imageUrl: "/categories/art&culture_curations.jpg", 
                buttonText: "Discover Culture" 
            }
        ]
    },
    {
        title: "Bespoke Collection", 
        subtitle: "Reserved for those seeking the rarest and most personal experiences. Available by special request only.",
        items: [
            { 
                title: "The Atelier Experience", 
                description: "Collaborate with Mireaux's curators to design a one-of-a-kind journey — no templates, no limits.", 
                imageUrl: "/categories/the_atelier_experience.jpg", 
                buttonText: "Request Atelier" 
            },
            { 
                title: "Philanthropic Voyages", 
                description: "Experiences that give back — travel integrated with conservation, education, and community initiatives.", 
                imageUrl: "/categories/philantropic%20voyages.jpg", 
                buttonText: "Learn More" 
            },
            { 
                title: "Seasonal Signature Journeys", 
                description: "Limited-edition trips tied to natural phenomena or global events — cherry blossom stays, polar dawn retreats, desert bloom escapes.", 
                imageUrl: "/categories/seasonal_signature_journeys.jpg", 
                buttonText: "View Availability" 
            }
        ]
    }
];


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
            {/* Main container with light beige background and deep tide text color */}
            <div 
                className={`min-h-screen ${interClassName}`}
                style={{ backgroundColor: COLOR_LIGHT_BEIGE, color: COLOR_DEEP_TIDE }}
            >
                
                {/* Navigation Bar - Light background, dark text */}
                <nav className={`sticky top-0 z-40 flex justify-between items-center p-6 border-b mx-auto max-w-7xl md:justify-center ${cinzelClassName}`}
                      style={{ backgroundColor: COLOR_LIGHT_BEIGE, borderColor: COLOR_MUTED_SAGE }}
                >
                    <div className="text-3xl cursor-pointer md:hidden" style={{ color: COLOR_DEEP_TIDE }}>☰</div>
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        <li><a href="/" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>HOME</a></li>
                        <li><a href="/about" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>ABOUT US</a></li>
                        <li><a href="/gallery" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>GALLERY</a></li>
                        <li style={{ color: COLOR_DEEP_TIDE }}><a href="#top" className={`border-b-2 pb-1`} style={{ borderColor: COLOR_MUTED_SAGE }}>SERVICES</a></li>
                        <li><a href="/contact" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>CONTACT</a></li>
                    </ul>
                </nav>
                
                {/* Main Content */}
                <main className="relative flex flex-col items-center pt-10 pb-40">
                    
                    {/* Page Introduction - Text color is already set to deep tide by main div */}
                    <AnimatedSection delay={50} className="mb-40 max-w-5xl text-center px-4">
                        <h1 className={`text-6xl font-normal tracking-wide uppercase mb-6 ${playfairClassName}`} style={{ color: COLOR_DEEP_TIDE }}>
                            The Art of Travel
                        </h1>
                        <p className={`text-xl ${interClassName}`} style={{ color: COLOR_MUTED_SAGE }}>
                            Mireaux crafts journeys centered on intimacy, elegance, and deep cultural immersion, spanning from signature escapes to bespoke, no-limits explorations.
                        </p>
                    </AnimatedSection>

                    {/* Service Sections with Parallax Cards */}
                    <div className="w-full">
                        {serviceCategories.map((category, index) => (
                            <ServiceCategoryBlock key={index} {...category} />
                        ))}
                    </div>

                    {/* Closing CTA Section - Muted Sage background with light accent text */}
                    <AnimatedSection 
                        className="w-full mt-40"
                        delay={50}
                    >
                        <section 
                            className={`py-24`}
                            style={{ backgroundColor: COLOR_MUTED_SAGE, color: COLOR_LIGHT_ACCENT }}
                        >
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
                                        className={`px-8 py-3 border text-lg tracking-wider transition duration-300 rounded-lg`}
                                        style={{ borderColor: COLOR_LIGHT_ACCENT, color: COLOR_LIGHT_ACCENT }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLOR_LIGHT_BEIGE; e.currentTarget.style.color = COLOR_DEEP_TIDE; e.currentTarget.style.borderColor = COLOR_DEEP_TIDE; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = COLOR_LIGHT_ACCENT; e.currentTarget.style.borderColor = COLOR_LIGHT_ACCENT; }}
                                    >
                                        Start Your Journey
                                    </a>
                                    <a 
                                        href="#" 
                                        role="button"
                                        className={`px-8 py-3 border text-lg tracking-wider transition duration-300 rounded-lg`}
                                        style={{ borderColor: COLOR_LIGHT_ACCENT, color: COLOR_LIGHT_ACCENT }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = COLOR_LIGHT_BEIGE; e.currentTarget.style.color = COLOR_DEEP_TIDE; e.currentTarget.style.borderColor = COLOR_DEEP_TIDE; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = COLOR_LIGHT_ACCENT; e.currentTarget.style.borderColor = COLOR_LIGHT_ACCENT; }}
                                    >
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
