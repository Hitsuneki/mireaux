"use client";
import React, { useEffect, useRef, useState, useCallback } from 'react';

// --- Color Palette Constants ---
// Define colors outside component functions for stability
const COLOR_PRIMARY_DARK = '#576F6D'; // Main Background (Deep Teal/Sea Sage)
const COLOR_PRIMARY_LIGHT = '#D8D2C6'; // Main Text/Border/Accent (Light Stone)
const COLOR_ACCENT_LIGHT = '#CED6D7'; // Secondary Accent/Placeholder
const COLOR_LIGHT_BEIGE = '#F0EFE6'; // Section Background (Linen Beige)
const COLOR_DEEP_TIDE = '#405A5C'; // Section Text Color (Deep Tide Green)
const COLOR_SAGE_ACCENT = '#5F7E7B'; // CTA Background/Accent (Muted Sage)

// Font class names based on CSS imports
const cinzelClassName = 'font-cinzel'; 
const playfairClassName = 'font-playfair'; 
const interClassName = 'font-inter';

// --- Firebase Initialization (Required for Canvas) ---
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
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
            animation: fadeInUp 0.8s ease-out forwards;
        }
    `}} />
);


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

// --- Gallery Image Data (Paths Verified: MUST exist in /public/gallery/) ---
const galleryItems = [
    { id: 1, title: "Aegean Coastline", category: "Landscapes", ratio: "aspect-square", size: "col-span-1", image: "/gallery/aegan_coastline.jpg" },
    { id: 2, title: "Minimalist Retreat", category: "Architecture", ratio: "aspect-[4/3]", size: "col-span-2 md:col-span-2", image: "/gallery/minimalist_retreat.jpg" },
    { id: 3, title: "Quiet Library", category: "Interiors", ratio: "aspect-[2/3]", size: "col-span-1", image: "/gallery/quiet_library.jpg" },
    { id: 4, title: "Desert Sculpture", category: "Landscapes", ratio: "aspect-[3/4]", size: "col-span-1", image: "/gallery/desert_sculpture.jpg" },
    { id: 5, title: "Terracotta City", category: "Architecture", ratio: "aspect-[16/9]", size: "col-span-2", image: "/gallery/teracotta_city.jpg" },
    { id: 6, title: "Morning Tea Ritual", category: "Experiences", ratio: "aspect-square", size: "col-span-1", image: "/gallery/morning_tea_ritual.jpg" },
    { id: 7, title: "Cobbled Alley", category: "Experiences", ratio: "aspect-[2/1]", size: "col-span-2 md:col-span-2", image: "/gallery/cobbled_alley.jpg" },
    { id: 8, title: "Mountain Vista", category: "Landscapes", ratio: "aspect-square", size: "col-span-1", image: "/gallery/mountain_vista.jpg" },
    { id: 9, title: "Infinity Pool", category: "Architecture", ratio: "aspect-[3/2]", size: "col-span-1", image: "/gallery/infinity_pool.jpg" },
];

// --- Horizontal Scroll Progress Indicator Component ---
const ScrollProgress: React.FC = () => {
    const [progress, setProgress] = useState(0);

    const handleScroll = useCallback(() => {
        const scrollHeight = Math.max(
            document.body.scrollHeight, 
            document.documentElement.scrollHeight,
            document.body.offsetHeight, 
            document.documentElement.offsetHeight,
            document.body.clientHeight, 
            document.documentElement.clientHeight
        );
        const totalHeight = scrollHeight - window.innerHeight;
        const scrolled = window.scrollY;
        
        const newProgress = totalHeight > 0 ? (scrolled / totalHeight) * 100 : 0;
        setProgress(Math.min(100, Math.max(0, newProgress)));
    }, []);

    useEffect(() => {
        handleScroll();
        
        window.addEventListener('scroll', handleScroll);
        window.addEventListener('resize', handleScroll);
        window.addEventListener('load', handleScroll);
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
            window.removeEventListener('load', handleScroll);
        };
    }, [handleScroll]);

    return (
        <div className={`fixed top-0 left-0 w-full h-[3px] z-50 bg-[${COLOR_DEEP_TIDE}]`}> 
            {/* Using raw hex value here for the background to avoid hydration issues */}
            <div 
                className={`absolute top-0 left-0 h-full bg-[${COLOR_ACCENT_LIGHT}] transition-all duration-150 ease-out shadow-lg shadow-[${COLOR_ACCENT_LIGHT}]/50`}
                style={{ 
                    width: `${progress}%`,
                    opacity: progress > 0 ? 1 : 0,
                    transitionProperty: 'width, opacity'
                }}
            ></div>
        </div>
    );
};


// --- Gallery Tile Component (NEW IMPLEMENTATION) ---
const GalleryTile: React.FC<{ 
    item: typeof galleryItems[0];
    isExpanded: boolean;
    onClick: () => void;
}> = ({ item, isExpanded, onClick }) => {
    
    // Inline style object for backgroundColor is safer than class interpolation for this specific case
    const cardStyle = { backgroundColor: COLOR_DEEP_TIDE }; 

    // Determine dynamic classes based on expanded state
    const ratioClass = isExpanded ? 'aspect-[16/9]' : item.ratio;
    // When expanded, take full width on mobile (col-span-2) and desktop (col-span-4)
    const sizeClass = isExpanded ? 'col-span-2 md:col-span-4' : item.size;
    
    return (
        <div 
            // Apply dynamic classes and add smooth transition. High z-index when expanded to cover neighbors.
            className={`${ratioClass} ${sizeClass} overflow-hidden rounded-md group cursor-pointer shadow-xl relative transition-all duration-500 ease-in-out z-${isExpanded ? 50 : 10}`} 
            style={cardStyle} 
            onClick={onClick} // Add click handler here
        >
            <div className="absolute inset-0 w-full h-full">
                <img
                    src={item.image} 
                    alt={item.title}
                    // Simple, direct class string for the image
                    className="w-full h-full object-cover transition duration-700 ease-in-out group-hover:scale-[1.05] group-hover:opacity-90 grayscale-[20%]"
                    loading="lazy"
                />
            </div>
            
            {/* Overlay using simple utilities */}
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition duration-500 pointer-events-none"></div>
            
            {/* Text Overlay */}
            <div className={`absolute inset-0 flex items-end p-4 pointer-events-none z-10 ${isExpanded ? 'bg-black/20' : ''}`}>
                <div className="transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition duration-500">
                    <p className={`text-xl text-white ${playfairClassName}`}>{item.title}</p>
                    {/* Using raw hex for safety */}
                    <p className="text-xs text-[#D8D2C6]/80 uppercase tracking-widest">{item.category}</p>
                </div>
            </div>

            {/* Close Button (visible only when expanded) */}
            {isExpanded && (
                <button 
                    onClick={(e) => { e.stopPropagation(); onClick(); }} // Stop propagation prevents the click from toggling the card again
                    className="absolute top-3 right-3 z-50 p-2 text-white bg-black/50 hover:bg-black/70 rounded-full transition-opacity opacity-100 focus:outline-none"
                    aria-label="Close image view"
                >
                    {/* Inline SVG X icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </div>
    );
};


// --- THE GALLERY COMPONENT ---
const GalleryPage: React.FC = () => {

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
    
    // State for filtering, initialized to show all
    const [filter, setFilter] = useState<string>('All');
    const categories = ['All', ...new Set(galleryItems.map(item => item.category))];
    const filteredItems = galleryItems.filter(item => filter === 'All' || item.category === filter);

    // Parallax state and scroll handler
    const [scrollPosition, setScrollPosition] = useState(0);
    // NEW: State to track which item is expanded
    const [expandedItemId, setExpandedItemId] = useState<number | null>(null);

    const handleParallaxScroll = useCallback(() => {
        setScrollPosition(window.scrollY);
    }, []);

    useEffect(() => {
        // Add scroll listener for parallax effect
        window.addEventListener('scroll', handleParallaxScroll);
        
        return () => {
            // Cleanup
            window.removeEventListener('scroll', handleParallaxScroll);
        };
    }, [handleParallaxScroll]);


    return (
        <>
            <LoadFonts />
            <div className={`min-h-screen bg-[${COLOR_PRIMARY_DARK}] text-[${COLOR_PRIMARY_LIGHT}] ${interClassName}`}>
                
                {/* Scroll Progress Bar */}
                <ScrollProgress />
                
                {/* Navigation - Highlight Gallery */}
                <nav className={`flex justify-between items-center p-6 border-b border-[${COLOR_PRIMARY_LIGHT}] mx-auto max-w-7xl md:justify-center ${cinzelClassName}`}>
                    <div className="text-3xl cursor-pointer md:hidden">☰</div>
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        <li><a href="/" className="hover:text-white transition duration-300">HOME</a></li>
                        <li><a href="/about" className="hover:text-white transition duration-300">ABOUT US</a></li>
                        <li><a href="#top" className="text-white border-b-2 border-white pb-1">GALLERY</a></li>
                        <li><a href="/services" className="hover:text-white transition duration-300">SERVICES</a></li>
                        <li><a href="/contact" className="hover:text-white transition duration-300">CONTACT</a></li>
                    </ul>
                </nav>

                <main className="relative flex flex-col items-center pt-20 pb-16 px-4">
                    
                    {/* Hero Header - Parallax Effect Applied */}
                    <div 
                        className="mb-20 text-center relative z-10 transition-transform duration-75 ease-out"
                        style={{ transform: `translateY(${scrollPosition * 0.3}px)` }}
                    >
                        <h1 
                            className={`text-[15vw] md:text-[10vw] font-bold text-center text-white/90 leading-none ${cinzelClassName}`}
                        >
                            GALLERY
                        </h1>
                        <p className={`text-xl md:text-2xl mt-4 text-[${COLOR_PRIMARY_LIGHT}]/80 ${playfairClassName}`}>
                            A Curated View of Effortless Travel
                        </p>
                    </div>

                    {/* Filter Bar */}
                    <div className="w-full max-w-7xl mx-auto mb-16 px-4">
                        <div className="flex flex-wrap justify-center space-x-4 md:space-x-8 text-lg font-medium">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setFilter(cat)}
                                    // FIX: Using raw hex codes directly in the class interpolation 
                                    // to ensure server/client string consistency (avoiding variable parsing issues)
                                    className={`px-4 py-2 rounded-full transition duration-300 
                                        ${filter === cat 
                                            ? 'bg-white text-[#576F6D] shadow-inner' // COLOR_PRIMARY_DARK
                                            : 'text-[#D8D2C6] hover:text-white hover:bg-white/10' // COLOR_PRIMARY_LIGHT
                                        }`
                                    }
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>


                    {/* Image Grid */}
                    <section className="w-full max-w-7xl mx-auto px-4">
                        {/* KEY ADDED: Forces the grid to fully remount when the filter changes, solving potential rendering bugs. */}
                        <div 
                            key={filter} // This is crucial for forcing re-render
                            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 lg:gap-8 auto-rows-min"
                        >
                            {filteredItems.map((item) => (
                                <GalleryTile 
                                    key={item.id} 
                                    item={item} 
                                    isExpanded={expandedItemId === item.id}
                                    onClick={() => setExpandedItemId(expandedItemId === item.id ? null : item.id)}
                                />
                            ))}
                        </div>
                    </section>

                    {/* Closing CTA Section */}
                    <AnimatedSection 
                        className="w-full mt-40"
                        delay={50}
                    >
                        <section className={`bg-[${COLOR_SAGE_ACCENT}] text-[${COLOR_LIGHT_BEIGE}] py-24`}>
                            <div className="max-w-4xl mx-auto text-center px-4 space-y-10">
                                <p className={`text-4xl italic ${playfairClassName}`}>
                                    “Where will your reflection take you next?”
                                </p>
                                <p className="text-xl max-w-2xl mx-auto">
                                    Browse our full collection of bespoke travel experiences.
                                </p>
                                <div className="flex justify-center space-x-6 pt-4">
                                    <a 
                                        href="#" 
                                        role="button"
                                        className={`px-8 py-3 border border-[${COLOR_PRIMARY_LIGHT}] text-[${COLOR_PRIMARY_LIGHT}] text-lg tracking-wider
                                                hover:bg-[${COLOR_PRIMARY_LIGHT}] hover:text-[${COLOR_PRIMARY_DARK}] transition duration-300`}>
                                        Plan Your Escape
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

export default GalleryPage;
