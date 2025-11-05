"use client";
import React, { useEffect } from 'react';

// --- Color Palette Constants ---
const COLOR_LIGHT_BEIGE = '#EFEAE3'; // Main Background
const COLOR_DEEP_TIDE = '#324545';   // Dark Primary
const COLOR_MUTED_SAGE = '#576F6D';  // Accent 1
const COLOR_LIGHT_ACCENT = '#D8D2C6';// Light Accent
const COLOR_SEA_SAGE = '#6A8080';    // Accent 2

// --- Firebase Initialization ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initialAuthToken : null;

// Helper function to inject external fonts via CSS @import
const LoadFonts: React.FC = () => (
    <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Playfair+Display:wght@400;500&family=Inter:wght@400&display=swap');
        
        .font-cinzel { font-family: 'Cinzel Decorative', serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-inter { font-family: 'Inter', sans-serif; }
        
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
            animation: fadeInUp 0.8s ease-out forwards;
        }
    `}} />
);

const cinzelClassName = 'font-cinzel'; 
const playfairClassName = 'font-playfair'; 
const interClassName = 'font-inter';

// --- Service Collection Data ---
interface ServiceItem {
    title: string;
    subItems: string[];
    images?: string[];
}

interface ServiceCategory {
    romanNumeral: string;
    title: string;
    subtitle: string;
    items: ServiceItem[];
}

const serviceCollection: ServiceCategory[] = [
    {
        romanNumeral: "I",
        title: "Signature Journeys",
        subtitle: "Core Experiences - The handcrafted itineraries that define Mireaux's spirit.",
        items: [
            {
                title: "Luxury Getaways",
                subItems: [
                    "The Coastal Reverie",
                    "Highland Serenity",
                    "Desert Stillness",
                    "Countryside Manor Escapes"
                ],
                images: ["/gallery/aegan_coastline.jpg", "/gallery/minimalist_retreat.jpg"]
            },
            {
                title: "Cultural Immersion Tours",
                subItems: [
                    "Tales of the Old World",
                    "The Flavors of Heritage"
                ],
                images: ["/gallery/teracotta_city.jpg", "/gallery/morning_tea_ritual.jpg"]
            },
            {
                title: "Private Island Escapes",
                subItems: [
                    "Azure Horizon"
                ],
                images: ["/gallery/infinity_pool.jpg", "/gallery/desert_sculpture.jpg"]
            },
            {
                title: "Romance Journeys",
                subItems: [
                    "The Honeymoon Reverie"
                ],
                images: ["/gallery/cobbled_alley.jpg", "/gallery/quiet_library.jpg"]
            }
        ]
    },
    {
        romanNumeral: "II",
        title: "Curated Extensions",
        subtitle: "Specialized Offerings - Designed to complement or refine your core experiences.",
        items: [
            {
                title: "Bespoke Itinerary Design",
                subItems: [
                    "The Signature Blueprint"
                ],
                images: ["/gallery/mountain_vista.jpg"]
            },
            {
                title: "Luxury Cruise & Yacht Experiences",
                subItems: [
                    "Mediterranean Canvas"
                ],
                images: ["/gallery/aegan_coastline.jpg"]
            },
            {
                title: "Wellness & Retreats",
                subItems: [
                    "Mindful Horizons"
                ],
                images: ["/gallery/minimalist_retreat.jpg"]
            },
            {
                title: "Gastronomic Expeditions",
                subItems: [
                    "Vineyard Mornings"
                ],
                images: ["/gallery/morning_tea_ritual.jpg"]
            },
            {
                title: "Art & Culture Curations",
                subItems: [],
                images: ["/gallery/teracotta_city.jpg"]
            }
        ]
    },
    {
        romanNumeral: "III",
        title: "Elite Concierge & Lifestyle Services",
        subtitle: "For those who see travel as a refined form of living.",
        items: [
            {
                title: "Travel Concierge",
                subItems: [
                    "Personal Journey Curator"
                ],
                images: ["/gallery/quiet_library.jpg"]
            },
            {
                title: "Private Transfers & Charters",
                subItems: [
                    "Skyward Elegance"
                ],
                images: ["/gallery/infinity_pool.jpg"]
            },
            {
                title: "Event & Celebration Travel",
                subItems: [
                    "The Destination Wedding Atelier"
                ],
                images: ["/gallery/cobbled_alley.jpg"]
            },
            {
                title: "Art & Culture Curations",
                subItems: [
                    "Private Vernissages"
                ],
                images: []
            },
            {
                title: "Philanthropic Voyages",
                subItems: [],
                images: ["/gallery/desert_sculpture.jpg"]
            }
        ]
    },
    {
        romanNumeral: "IV",
        title: "The Bespoke Collection",
        subtitle: "By Request Only - For those seeking the rarest and most personal experiences.",
        items: [
            {
                title: "The Atelier Experience",
                subItems: [
                    "Co-Create Your Journey"
                ],
                images: []
            },
            {
                title: "Philanthropic Voyages",
                subItems: [
                    "Conservation Pathways"
                ],
                images: []
            },
            {
                title: "Seasonal Signature Journeys",
                subItems: [
                    "Sakura & Silence",
                    "Northern Light Sojourn"
                ],
                images: []
            }
        ]
    }
];

const optionalAddons = [
    { title: "Luxury Photography Packages" },
    { title: "Gifting & Keepsakes" },
    { title: "Membership Tiers" }
];

// --- THE SERVICE COLLECTION PAGE ---
const ServiceCollectionPage: React.FC = () => {
    // Initialize Firebase and authenticate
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
            <div 
                className={`min-h-screen ${interClassName}`}
                style={{ backgroundColor: COLOR_LIGHT_BEIGE, color: COLOR_DEEP_TIDE }}
            >
                
                {/* Navigation Bar */}
                <nav className={`sticky top-0 z-40 flex justify-between items-center p-6 border-b mx-auto max-w-7xl ${cinzelClassName}`}
                      style={{ backgroundColor: COLOR_LIGHT_BEIGE, borderColor: COLOR_MUTED_SAGE }}
                >
                    <a href="/" className={`text-2xl font-bold ${cinzelClassName}`} style={{ color: COLOR_DEEP_TIDE }}>
                        MIREAUX
                    </a>
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        <li><a href="/" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition duration-300">HOME</a></li>
                        <li><a href="/about" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition duration-300">ABOUT US</a></li>
                        <li><a href="/gallery" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition duration-300">GALLERY</a></li>
                        <li><a href="/services" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition duration-300">SERVICES</a></li>
                        <li><a href="/contact" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition duration-300">CONTACT</a></li>
                    </ul>
                    <div className={`md:hidden text-3xl cursor-pointer`} style={{ color: COLOR_DEEP_TIDE }}>☰</div>
                </nav>
                
                {/* Main Content */}
                <main className="relative flex flex-col items-center pt-16 pb-40 px-4">
                    
                    {/* Page Title */}
                    <div className="mb-20 max-w-5xl text-center">
                        <h1 className={`text-6xl md:text-7xl font-bold leading-none mb-8 ${cinzelClassName} uppercase tracking-widest`}
                            style={{ color: COLOR_DEEP_TIDE }}
                        >
                            COMPLETE SERVICE COLLECTION
                        </h1>
                        <div className={`w-32 h-1 mx-auto my-8`} style={{ backgroundColor: COLOR_MUTED_SAGE }}></div>
                    </div>

                    {/* Service Categories */}
                    <div className="w-full max-w-7xl space-y-24">
                        {serviceCollection.map((category, categoryIndex) => (
                            <section key={categoryIndex} className="mb-24">
                                {/* Category Header */}
                                <div className="mb-12 text-center">
                                    <div className="flex items-center justify-center mb-4">
                                        <span className={`text-4xl md:text-5xl font-bold mr-4 ${cinzelClassName}`}
                                              style={{ color: COLOR_MUTED_SAGE }}
                                        >
                                            {category.romanNumeral}.
                                        </span>
                                        <h2 className={`text-4xl md:text-5xl font-bold ${playfairClassName}`}
                                            style={{ color: COLOR_DEEP_TIDE }}
                                        >
                                            {category.title}
                                        </h2>
                                    </div>
                                    <p className={`text-lg md:text-xl mt-4 ${interClassName}`}
                                       style={{ color: COLOR_MUTED_SAGE }}
                                    >
                                        {category.subtitle}
                                    </p>
                                    <div className={`w-24 h-1 mx-auto my-6`} style={{ backgroundColor: COLOR_MUTED_SAGE }}></div>
                                </div>

                                {/* Service Items */}
                                <div className="space-y-16">
                                    {category.items.map((item, itemIndex) => (
                                        <div key={itemIndex} className="border-l-4 pl-8"
                                             style={{ borderColor: COLOR_MUTED_SAGE }}
                                        >
                                            <h3 className={`text-3xl md:text-4xl font-semibold mb-4 ${playfairClassName}`}
                                                style={{ color: COLOR_DEEP_TIDE }}
                                            >
                                                {item.title}
                                            </h3>
                                            
                                            {/* Sub-items */}
                                            {item.subItems.length > 0 && (
                                                <ul className="space-y-3 mb-6 ml-4">
                                                    {item.subItems.map((subItem, subIndex) => (
                                                        <li key={subIndex} className={`text-lg ${interClassName}`}
                                                            style={{ color: COLOR_MUTED_SAGE }}
                                                        >
                                                            • {subItem}
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}

                                            {/* Images */}
                                            {item.images && item.images.length > 0 && (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                                    {item.images.map((imageUrl, imgIndex) => (
                                                        <div key={imgIndex} className="rounded-lg overflow-hidden shadow-lg">
                                                            <img
                                                                src={imageUrl}
                                                                alt={`${item.title} ${imgIndex + 1}`}
                                                                className="w-full h-48 object-cover"
                                                                onError={(e) => {
                                                                    const target = e.currentTarget as HTMLImageElement;
                                                                    target.style.display = 'none';
                                                                }}
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>

                    {/* Optional Add-ons Section */}
                    <section className="w-full max-w-7xl mt-32">
                        <div className="text-center mb-12">
                            <h2 className={`text-4xl md:text-5xl font-bold mb-4 ${playfairClassName}`}
                                style={{ color: COLOR_DEEP_TIDE }}
                            >
                                💎 Optional Add-ons
                            </h2>
                            <p className={`text-lg ${interClassName}`}
                               style={{ color: COLOR_MUTED_SAGE }}
                            >
                                Subtle enhancements to complete the experience
                            </p>
                            <div className={`w-24 h-1 mx-auto my-6`} style={{ backgroundColor: COLOR_MUTED_SAGE }}></div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {optionalAddons.map((addon, index) => (
                                <div key={index} 
                                     className="p-6 border rounded-lg text-center"
                                     style={{ borderColor: COLOR_MUTED_SAGE }}
                                >
                                    <h3 className={`text-2xl font-semibold ${playfairClassName}`}
                                        style={{ color: COLOR_DEEP_TIDE }}
                                    >
                                        {addon.title}
                                    </h3>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section className="w-full mt-40 py-24"
                             style={{ backgroundColor: COLOR_MUTED_SAGE, color: COLOR_LIGHT_ACCENT }}
                    >
                        <div className="max-w-4xl mx-auto text-center px-4 space-y-10">
                            <p className={`text-4xl italic ${playfairClassName}`}>
                                "Where will your reflection take you next?"
                            </p>
                            <p className="text-xl max-w-2xl mx-auto">
                                Begin your story with Mireaux — access our full collection of bespoke travel experiences.
                            </p>
                            <div className="flex justify-center space-x-6 pt-4">
                                <a 
                                    href="/contact" 
                                    role="button"
                                    className="px-8 py-3 border text-lg tracking-wider transition duration-300 rounded-lg"
                                    style={{ borderColor: COLOR_LIGHT_ACCENT, color: COLOR_LIGHT_ACCENT }}
                                    onMouseEnter={(e) => { 
                                        e.currentTarget.style.backgroundColor = COLOR_LIGHT_BEIGE; 
                                        e.currentTarget.style.color = COLOR_DEEP_TIDE; 
                                        e.currentTarget.style.borderColor = COLOR_DEEP_TIDE; 
                                    }}
                                    onMouseLeave={(e) => { 
                                        e.currentTarget.style.backgroundColor = 'transparent'; 
                                        e.currentTarget.style.color = COLOR_LIGHT_ACCENT; 
                                        e.currentTarget.style.borderColor = COLOR_LIGHT_ACCENT; 
                                    }}
                                >
                                    Contact Us
                                </a>
                                <a 
                                    href="/services" 
                                    role="button"
                                    className="px-8 py-3 border text-lg tracking-wider transition duration-300 rounded-lg"
                                    style={{ borderColor: COLOR_LIGHT_ACCENT, color: COLOR_LIGHT_ACCENT }}
                                    onMouseEnter={(e) => { 
                                        e.currentTarget.style.backgroundColor = COLOR_LIGHT_BEIGE; 
                                        e.currentTarget.style.color = COLOR_DEEP_TIDE; 
                                        e.currentTarget.style.borderColor = COLOR_DEEP_TIDE; 
                                    }}
                                    onMouseLeave={(e) => { 
                                        e.currentTarget.style.backgroundColor = 'transparent'; 
                                        e.currentTarget.style.color = COLOR_LIGHT_ACCENT; 
                                        e.currentTarget.style.borderColor = COLOR_LIGHT_ACCENT; 
                                    }}
                                >
                                    View Services
                                </a>
                            </div>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}

export default ServiceCollectionPage;

