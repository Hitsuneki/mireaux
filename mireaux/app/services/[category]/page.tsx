"use client";
import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';

// --- Color Palette Constants ---
const COLOR_LIGHT_BEIGE = '#EFEAE3';
const COLOR_DEEP_TIDE = '#324545';
const COLOR_MUTED_SAGE = '#576F6D';
const COLOR_LIGHT_ACCENT = '#D8D2C6';
const COLOR_SEA_SAGE = '#6A8080';

// --- Firebase Initialization ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initialAuthToken : null;

// Helper function to inject external fonts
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

// --- Service Category Data ---
interface SubService {
    name: string;
    description?: string;
    images?: string[];
}

interface CategoryData {
    title: string;
    description: string;
    imageUrl: string;
    subServices: SubService[];
    parentCategory?: string;
}

// Helper function to convert slug to title
const slugToTitle = (slug: string): string => {
    return slug.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
};

// Service category data mapped by slug
const categoryDataMap: Record<string, CategoryData> = {
    'luxury-getaways': {
        title: 'Luxury Getaways',
        description: 'Tailored escapes to private villas, refined retreats, and boutique resorts. Perfectly balanced between leisure and design.',
        imageUrl: '/categories/luxury_gateway.jpg',
        parentCategory: 'Signature Journeys',
        subServices: [
            { name: 'The Coastal Reverie', description: 'Seaside sanctuaries where the ocean meets minimalist elegance.', images: ['/gallery/aegan_coastline.jpg'] },
            { name: 'Highland Serenity', description: 'Mountain retreats offering quiet luxury and breathtaking vistas.', images: ['/gallery/mountain_vista.jpg'] },
            { name: 'Desert Stillness', description: 'Oasis escapes in the world\'s most serene desert landscapes.', images: ['/gallery/desert_sculpture.jpg'] },
            { name: 'Countryside Manor Escapes', description: 'Historic estates reimagined for modern comfort and timeless beauty.', images: ['/gallery/minimalist_retreat.jpg'] }
        ]
    },
    'cultural-immersion-tours': {
        title: 'Cultural Immersion Tours',
        description: 'Authentic journeys through local artistry, gastronomy, and heritage. Every itinerary curated for connection and meaning.',
        imageUrl: '/categories/cultural_immersion_tours.jpg',
        parentCategory: 'Signature Journeys',
        subServices: [
            { name: 'Tales of the Old World', description: 'Journeys tracing the footsteps of history and tradition.', images: ['/gallery/teracotta_city.jpg'] },
            { name: 'The Flavors of Heritage', description: 'Culinary adventures connecting you with authentic local tastes and stories.', images: ['/gallery/morning_tea_ritual.jpg'] }
        ]
    },
    'private-island-escapes': {
        title: 'Private Island Escapes',
        description: 'Exclusive hideaways surrounded by sea and silence. Personalized service, discreet luxury, and endless horizons.',
        imageUrl: '/categories/private_island_escapes.jpg',
        parentCategory: 'Signature Journeys',
        subServices: [
            { name: 'Azure Horizon', description: 'Private island sanctuaries with uninterrupted ocean views.', images: ['/gallery/infinity_pool.jpg', '/gallery/desert_sculpture.jpg'] }
        ]
    },
    'romance-journeys': {
        title: 'Romance Journeys',
        description: 'Bespoke honeymoon and couple experiences centered on intimacy, calm, and timeless elegance.',
        imageUrl: '/categories/romance_journeys.jpg',
        parentCategory: 'Signature Journeys',
        subServices: [
            { name: 'The Honeymoon Reverie', description: 'Intimate escapes designed for couples seeking tranquility and connection.', images: ['/gallery/cobbled_alley.jpg', '/gallery/quiet_library.jpg'] }
        ]
    },
    'bespoke-itinerary-design': {
        title: 'Bespoke Itinerary Design',
        description: 'From concept to return — every journey is individually crafted, aligned with personal rhythm and aesthetic.',
        imageUrl: '/categories/bespoke_itinerary_design.jpg',
        parentCategory: 'Curated Extensions',
        subServices: [
            { name: 'The Signature Blueprint', description: 'Co-create a journey that reflects your unique vision and preferences.', images: ['/gallery/mountain_vista.jpg'] }
        ]
    },
    'luxury-cruise-yacht-experiences': {
        title: 'Luxury Cruise & Yacht Experiences',
        description: 'Private charters across Mediterranean, Polynesian, or Philippine seas — where the voyage itself is the destination.',
        imageUrl: '/categories/Luxury_Cruise_&_Yacht_Experiences.jpg',
        parentCategory: 'Curated Extensions',
        subServices: [
            { name: 'Mediterranean Canvas', description: 'Sail through azure waters with personalized luxury at every port.', images: ['/gallery/aegan_coastline.jpg'] }
        ]
    },
    'wellness-retreats': {
        title: 'Wellness & Retreats',
        description: 'Immersive wellness travel blending mindfulness, spa therapy, and nature. Designed for renewal and reflection.',
        imageUrl: '/categories/wellness_&_retreats.jpg',
        parentCategory: 'Curated Extensions',
        subServices: [
            { name: 'Mindful Horizons', description: 'Retreats combining meditation, natural therapy, and serene environments.', images: ['/gallery/minimalist_retreat.jpg'] }
        ]
    },
    'gastronomic-expeditions': {
        title: 'Gastronomic Expeditions',
        description: 'Curated culinary journeys — private tastings, vineyard visits, and chef-led immersions around the world.',
        imageUrl: '/categories/gastronomic_expeditions.jpg',
        parentCategory: 'Curated Extensions',
        subServices: [
            { name: 'Vineyard Mornings', description: 'Exclusive wine country experiences with master vintners.', images: ['/gallery/morning_tea_ritual.jpg'] }
        ]
    },
    'travel-concierge': {
        title: 'Travel Concierge',
        description: '24/7 luxury assistance for reservations, itinerary adjustments, and on-ground coordination.',
        imageUrl: '/categories/travel_concierge.jpg',
        parentCategory: 'Elite Concierge',
        subServices: [
            { name: 'Personal Journey Curator', description: 'Dedicated support ensuring every moment of your journey is seamless.', images: ['/gallery/quiet_library.jpg'] }
        ]
    },
    'private-transfers-charters': {
        title: 'Private Transfers & Charters',
        description: 'First-class air, yacht, or ground transfers tailored to your schedule and comfort.',
        imageUrl: '/categories/private%20transfers&charters.jpg',
        parentCategory: 'Elite Concierge',
        subServices: [
            { name: 'Skyward Elegance', description: 'Private aviation services for discerning travelers.', images: ['/gallery/infinity_pool.jpg'] }
        ]
    },
    'event-celebration-travel': {
        title: 'Event & Celebration Travel',
        description: 'Destination weddings, anniversaries, or family gatherings — executed with discretion and artistry.',
        imageUrl: '/categories/event&celebration_travel.jpg',
        parentCategory: 'Elite Concierge',
        subServices: [
            { name: 'The Destination Wedding Atelier', description: 'Bespoke wedding journeys in the world\'s most romantic settings.', images: ['/gallery/cobbled_alley.jpg'] }
        ]
    },
    'art-culture-curations': {
        title: 'Art & Culture Curations',
        description: 'Private gallery tours, artist studio visits, or cultural events arranged exclusively for Mireaux clients.',
        imageUrl: '/categories/art&culture_curations.jpg',
        parentCategory: 'Elite Concierge',
        subServices: [
            { name: 'Private Vernissages', description: 'Exclusive access to private collections and artist studios.', images: ['/gallery/teracotta_city.jpg'] }
        ]
    },
    'the-atelier-experience': {
        title: 'The Atelier Experience',
        description: 'Collaborate with Mireaux\'s curators to design a one-of-a-kind journey — no templates, no limits.',
        imageUrl: '/categories/the_atelier_experience.jpg',
        parentCategory: 'Bespoke Collection',
        subServices: [
            { name: 'Co-Create Your Journey', description: 'Work directly with our team to design an entirely custom experience.', images: [] }
        ]
    },
    'philanthropic-voyages': {
        title: 'Philanthropic Voyages',
        description: 'Experiences that give back — travel integrated with conservation, education, and community initiatives.',
        imageUrl: '/categories/philantropic%20voyages.jpg',
        parentCategory: 'Bespoke Collection',
        subServices: [
            { name: 'Conservation Pathways', description: 'Travel experiences that support wildlife and environmental conservation.', images: ['/gallery/desert_sculpture.jpg'] }
        ]
    },
    'seasonal-signature-journeys': {
        title: 'Seasonal Signature Journeys',
        description: 'Limited-edition trips tied to natural phenomena or global events — cherry blossom stays, polar dawn retreats, desert bloom escapes.',
        imageUrl: '/categories/seasonal_signature_journeys.jpg',
        parentCategory: 'Bespoke Collection',
        subServices: [
            { name: 'Sakura & Silence', description: 'Japan\'s cherry blossom season experienced through exclusive private access.', images: [] },
            { name: 'Northern Light Sojourn', description: 'Arctic escapes designed for witnessing the aurora borealis.', images: [] }
        ]
    }
};

// --- THE CATEGORY PAGE COMPONENT ---
const CategoryPage: React.FC = () => {
    const params = useParams();
    const categorySlug = params?.category as string;
    
    const categoryData = categorySlug ? categoryDataMap[categorySlug] : null;

    // Initialize Firebase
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

    if (!categoryData) {
        return (
            <>
                <LoadFonts />
                <div className={`min-h-screen flex items-center justify-center ${interClassName}`}
                     style={{ backgroundColor: COLOR_LIGHT_BEIGE }}
                >
                    <div className="text-center">
                        <h1 className={`text-4xl font-bold ${playfairClassName} mb-4`}
                            style={{ color: COLOR_DEEP_TIDE }}
                        >
                            Service Not Found
                        </h1>
                        <a href="/services" className={`text-lg ${interClassName}`}
                           style={{ color: COLOR_MUTED_SAGE }}
                        >
                            Return to Services
                        </a>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <LoadFonts />
            <div 
                className={`min-h-screen ${interClassName}`}
                style={{ backgroundColor: COLOR_LIGHT_BEIGE, color: COLOR_DEEP_TIDE }}
            >
                {/* Navigation */}
                <nav className={`sticky top-0 z-40 flex justify-between items-center p-6 border-b mx-auto max-w-7xl ${cinzelClassName}`}
                      style={{ backgroundColor: COLOR_LIGHT_BEIGE, borderColor: COLOR_MUTED_SAGE }}
                >
                    <a href="/" className={`text-2xl font-bold ${cinzelClassName}`} style={{ color: COLOR_DEEP_TIDE }}>
                        MIREAUX
                    </a>
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        <li><a href="/" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition">HOME</a></li>
                        <li><a href="/about" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition">ABOUT US</a></li>
                        <li><a href="/gallery" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition">GALLERY</a></li>
                        <li><a href="/services" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition">SERVICES</a></li>
                        <li><a href="/contact" style={{ color: COLOR_DEEP_TIDE }} className="hover:opacity-70 transition">CONTACT</a></li>
                    </ul>
                    <div className={`md:hidden text-3xl cursor-pointer`} style={{ color: COLOR_DEEP_TIDE }}>☰</div>
                </nav>

                {/* Hero Section with Category Image */}
                <section className="relative h-[60vh] md:h-[70vh] w-full flex items-center justify-center overflow-hidden">
                    <div 
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ 
                            backgroundImage: `url(${categoryData.imageUrl})`,
                            filter: 'grayscale(30%) brightness(60%)',
                        }}
                    />
                    <div className="relative z-10 text-center px-4">
                        {categoryData.parentCategory && (
                            <p className={`text-sm md:text-base uppercase tracking-widest mb-4 ${interClassName}`}
                               style={{ color: COLOR_LIGHT_ACCENT }}
                            >
                                {categoryData.parentCategory}
                            </p>
                        )}
                        <h1 className={`text-5xl md:text-7xl font-bold ${cinzelClassName} mb-6`}
                            style={{ color: '#FFFFFF', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
                        >
                            {categoryData.title}
                        </h1>
                        <div className={`w-32 h-1 mx-auto`} style={{ backgroundColor: COLOR_LIGHT_ACCENT }}></div>
                    </div>
                </section>

                {/* Main Content */}
                <main className="relative flex flex-col items-center pt-20 pb-40 px-4">
                    {/* Description */}
                    <div className="max-w-4xl text-center mb-20">
                        <p className={`text-xl md:text-2xl ${playfairClassName} leading-relaxed`}
                           style={{ color: COLOR_MUTED_SAGE }}
                        >
                            {categoryData.description}
                        </p>
                    </div>

                    {/* Sub-Services */}
                    <div className="w-full max-w-7xl space-y-24">
                        {categoryData.subServices.map((subService, index) => (
                            <section key={index} className="mb-16">
                                <div className="grid md:grid-cols-2 gap-12 items-center">
                                    {/* Content */}
                                    <div className={index % 2 === 0 ? '' : 'md:order-2'}>
                                        <h2 className={`text-3xl md:text-4xl font-semibold mb-6 ${playfairClassName}`}
                                            style={{ color: COLOR_DEEP_TIDE }}
                                        >
                                            {subService.name}
                                        </h2>
                                        {subService.description && (
                                            <p className={`text-lg ${interClassName} leading-relaxed mb-6`}
                                               style={{ color: COLOR_MUTED_SAGE }}
                                            >
                                                {subService.description}
                                            </p>
                                        )}
                                        <button className={`px-8 py-3 border text-lg tracking-wider transition duration-300 rounded-lg`}
                                                style={{ 
                                                    borderColor: COLOR_MUTED_SAGE, 
                                                    color: COLOR_DEEP_TIDE 
                                                }}
                                                onMouseEnter={(e) => { 
                                                    e.currentTarget.style.backgroundColor = COLOR_MUTED_SAGE; 
                                                    e.currentTarget.style.color = COLOR_LIGHT_BEIGE; 
                                                }}
                                                onMouseLeave={(e) => { 
                                                    e.currentTarget.style.backgroundColor = 'transparent'; 
                                                    e.currentTarget.style.color = COLOR_DEEP_TIDE; 
                                                }}
                                        >
                                            Learn More
                                        </button>
                                    </div>

                                    {/* Images */}
                                    {subService.images && subService.images.length > 0 && (
                                        <div className={index % 2 === 0 ? '' : 'md:order-1'}>
                                            <div className={`grid ${subService.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
                                                {subService.images.map((imgUrl, imgIndex) => (
                                                    <div key={imgIndex} className="rounded-lg overflow-hidden shadow-xl">
                                                        <img
                                                            src={imgUrl}
                                                            alt={`${subService.name} ${imgIndex + 1}`}
                                                            className="w-full h-64 object-cover"
                                                            onError={(e) => {
                                                                const target = e.currentTarget as HTMLImageElement;
                                                                target.style.display = 'none';
                                                            }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </section>
                        ))}
                    </div>

                    {/* CTA Section */}
                    <section className="w-full max-w-4xl mt-32 text-center py-16 border-t"
                             style={{ borderColor: COLOR_MUTED_SAGE }}
                    >
                        <p className={`text-2xl ${playfairClassName} mb-8`}
                           style={{ color: COLOR_DEEP_TIDE }}
                        >
                            Ready to begin your journey?
                        </p>
                        <div className="flex flex-col md:flex-row gap-6 justify-center">
                            <a 
                                href="/contact" 
                                className="px-10 py-4 border text-lg tracking-wider transition duration-300 rounded-lg"
                                style={{ 
                                    borderColor: COLOR_MUTED_SAGE, 
                                    color: COLOR_DEEP_TIDE 
                                }}
                                onMouseEnter={(e) => { 
                                    e.currentTarget.style.backgroundColor = COLOR_MUTED_SAGE; 
                                    e.currentTarget.style.color = COLOR_LIGHT_BEIGE; 
                                }}
                                onMouseLeave={(e) => { 
                                    e.currentTarget.style.backgroundColor = 'transparent'; 
                                    e.currentTarget.style.color = COLOR_DEEP_TIDE; 
                                }}
                            >
                                Contact Us
                            </a>
                            <a 
                                href="/services" 
                                className="px-10 py-4 border text-lg tracking-wider transition duration-300 rounded-lg"
                                style={{ 
                                    borderColor: COLOR_MUTED_SAGE, 
                                    color: COLOR_DEEP_TIDE 
                                }}
                                onMouseEnter={(e) => { 
                                    e.currentTarget.style.backgroundColor = COLOR_MUTED_SAGE; 
                                    e.currentTarget.style.color = COLOR_LIGHT_BEIGE; 
                                }}
                                onMouseLeave={(e) => { 
                                    e.currentTarget.style.backgroundColor = 'transparent'; 
                                    e.currentTarget.style.color = COLOR_DEEP_TIDE; 
                                }}
                            >
                                View All Services
                            </a>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}

export default CategoryPage;

