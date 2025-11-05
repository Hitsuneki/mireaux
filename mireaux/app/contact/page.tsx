"use client";
import React, { useEffect, useState } from 'react';
// Icons are defined as inline SVG components below to resolve "Module not found" error.

// --- Color Palette Constants ---
const COLOR_LIGHT_BEIGE = '#EFEAE3'; // Main Background
const COLOR_DEEP_TIDE = '#324545';   // Dark Primary (Text, Button Background)
const COLOR_MUTED_SAGE = '#576F6D';  // Accent 1 (Subtitles, Borders)
const COLOR_LIGHT_ACCENT = '#D8D2C6';// Light Accent (Form borders, details)
const COLOR_SEA_SAGE = '#6A8080';    // Accent 2 (Navigation Hovers)
const COLOR_GOLD_START = '#f5e4b7';  // Gold Gradient Start
const COLOR_GOLD_END = '#9e8c6e';    // Gold Gradient End


// --- Firebase Initialization (Required for Canvas) ---
// Global variables are provided by the canvas environment
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// Helper function to inject external fonts via CSS @import
const LoadFonts: React.FC = () => (
    <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Playfair+Display:wght@400;500&family=Inter:wght@400&display=swap');
        
        /* Font class mappings */
        .font-cinzel { font-family: 'Cinzel Decorative', serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-inter { font-family: 'Inter', sans-serif; }
        
        /* Custom class for reliable gold text gradient */
        .gold-gradient-text {
            background-image: linear-gradient(to bottom right, ${COLOR_GOLD_START}, ${COLOR_GOLD_END});
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-fill-color: transparent;
        }
        /* Style for form elements to look elegant and blend with background */
        .elegant-input {
            background-color: ${COLOR_LIGHT_BEIGE};
            border: 1px solid ${COLOR_LIGHT_ACCENT};
            color: ${COLOR_DEEP_TIDE};
            transition: all 0.2s;
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
        }
        .elegant-input:focus {
            border-color: ${COLOR_MUTED_SAGE};
            outline: none;
            box-shadow: 0 0 0 1px ${COLOR_MUTED_SAGE};
        }
    `}} />
);

// Font class names
const cinzelClassName = 'font-cinzel'; 
const playfairClassName = 'font-playfair'; 
const interClassName = 'font-inter';


// --- INLINE SVG ICON COMPONENTS (Replacing lucide-react) ---

const MailIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.83 1.83 0 0 1-2.06 0L2 7" />
    </svg>
);

const PhoneIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6.04-6.04 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.08 2h3a2 2 0 0 1 2 1.73l.7 6.07a2 2 0 0 1-.5 1.77L5.75 16a20.08 20.08 0 0 0 7.28 7.28l.14-.15a2 2 0 0 0 1.77-.5l6.07.7a2 2 0 0 1 1.73 2z" transform="rotate(-45 12 12)" />
    </svg>
);

const MapPinIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
    </svg>
);

const SendIcon: React.FC<{ size?: number; className?: string }> = ({ size = 18, className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
    </svg>
);

// --- Form Components ---

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

const Input: React.FC<InputProps> = ({ label, id, ...props }) => (
    <div className="w-full">
        <label htmlFor={id} className={`block text-sm font-medium mb-2 ${interClassName}`} style={{ color: COLOR_MUTED_SAGE }}>
            {label}
        </label>
        <input id={id} className="elegant-input w-full" {...props} />
    </div>
);

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
}

const TextArea: React.FC<TextAreaProps> = ({ label, id, ...props }) => (
    <div className="w-full">
        <label htmlFor={id} className={`block text-sm font-medium mb-2 ${interClassName}`} style={{ color: COLOR_MUTED_SAGE }}>
            {label}
        </label>
        <textarea id={id} rows={5} className="elegant-input w-full resize-none" {...props} />
    </div>
);

const SubmitButton: React.FC = () => (
    <button
        type="submit"
        className={`flex items-center justify-center space-x-2 px-10 py-3 rounded-lg text-lg tracking-wider transition duration-300 shadow-md ${interClassName}`}
        style={{ 
            backgroundColor: COLOR_DEEP_TIDE, 
            color: COLOR_LIGHT_BEIGE, 
            borderColor: COLOR_DEEP_TIDE 
        }}
        onMouseEnter={(e) => { 
            e.currentTarget.style.backgroundColor = COLOR_SEA_SAGE; 
            e.currentTarget.style.color = COLOR_LIGHT_BEIGE;
        }}
        onMouseLeave={(e) => { 
            e.currentTarget.style.backgroundColor = COLOR_DEEP_TIDE; 
            e.currentTarget.style.color = COLOR_LIGHT_BEIGE;
        }}
    >
        <span>Send Inquiry</span>
        {/* USING INLINE SVG COMPONENT */}
        <SendIcon size={18} />
    </button>
);


// --- Contact Information Block Component ---
interface ContactDetailProps {
    icon: React.ReactNode;
    title: string;
    content: string | React.ReactNode;
}

const ContactDetail: React.FC<ContactDetailProps> = ({ icon, title, content }) => (
    <div className="flex space-x-4 p-4 rounded-xl items-start" style={{ borderLeft: `4px solid ${COLOR_MUTED_SAGE}` }}>
        <div style={{ color: COLOR_MUTED_SAGE }} className="mt-1 flex-shrink-0">
            {icon}
        </div>
        <div>
            <h3 className={`text-xl font-medium mb-1 ${playfairClassName}`} style={{ color: COLOR_DEEP_TIDE }}>
                {title}
            </h3>
            <div className={`text-base ${interClassName}`} style={{ color: COLOR_MUTED_SAGE }}>
                {content}
            </div>
        </div>
    </div>
);


// --- Main Contact Form Component ---
const ContactForm: React.FC = () => {
    // Basic state management for form appearance, not functional submission
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, this would send data to a backend service.
        console.log("Form Submitted:", formData);
        // NOTE: We are using a simple alert here, but in a real React app, 
        // a custom modal should be used instead of the built-in alert().
        // FIX: Replaced alert() with console.log to avoid runtime issues
        console.log('Thank you for your message! We will be in touch shortly.');
        setFormData({ name: '', email: '', message: '' });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-10 rounded-xl" style={{ border: `1px solid ${COLOR_LIGHT_ACCENT}` }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input 
                    label="Full Name" 
                    id="name" 
                    type="text" 
                    placeholder="Jane Mireaux" 
                    value={formData.name} 
                    onChange={handleChange} 
                    required 
                />
                <Input 
                    label="Email Address" 
                    id="email" 
                    type="email" 
                    placeholder="jane@mireauxtravel.com" 
                    value={formData.email} 
                    onChange={handleChange} 
                    required 
                />
            </div>
            <TextArea 
                label="Your Inquiry or Travel Concept" 
                id="message" 
                placeholder="I am interested in a 10-day cultural tour of Kyoto in October..."
                value={formData.message} 
                onChange={handleChange} 
                required 
            />
            <div className="pt-4 text-center">
                <SubmitButton />
            </div>
        </form>
    );
};


// --- The Contact Page Component ---
const ContactPage: React.FC = () => {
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
            {/* Main container with light beige background and deep tide text color 
                Added color-scheme: light to resist browser dark mode inversion 
            */}
            <div 
                className={`min-h-screen ${interClassName}`}
                style={{ backgroundColor: COLOR_LIGHT_BEIGE, color: COLOR_DEEP_TIDE, colorScheme: 'light' }}
            >
                
                {/* Navigation Bar */}
                <nav className={`sticky top-0 z-40 flex justify-between items-center p-6 border-b mx-auto max-w-7xl md:justify-center ${cinzelClassName}`}
                      style={{ backgroundColor: COLOR_LIGHT_BEIGE, borderColor: COLOR_MUTED_SAGE }}
                >
                    <div className="text-3xl cursor-pointer md:hidden" style={{ color: COLOR_DEEP_TIDE }}>☰</div>
                    <ul className="hidden md:flex space-x-10 text-xl tracking-wider">
                        <li><a href="/" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>HOME</a></li>
                        <li><a href="/about" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>ABOUT US</a></li>
                        <li><a href="/gallery" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>GALLERY</a></li>
                        <li><a href="/services" className={`hover:text-[${COLOR_SEA_SAGE}] transition duration-300`}>SERVICES</a></li>
                        <li style={{ color: COLOR_DEEP_TIDE }}><a href="#top" className={`border-b-2 pb-1`} style={{ borderColor: COLOR_MUTED_SAGE }}>CONTACT</a></li>
                    </ul>
                </nav>
                
                {/* Main Content */}
                <main className="max-w-7xl mx-auto pt-16 pb-32 px-4">
                    
                    {/* Header Section */}
                    <header className="text-center mb-20 max-w-4xl mx-auto">
                        <h1 className={`text-7xl font-light tracking-wide uppercase mb-4 ${playfairClassName}`} style={{ color: COLOR_DEEP_TIDE }}>
                            Connect With Our Curators
                        </h1>
                        <p className={`text-2xl ${playfairClassName} italic`} style={{ color: COLOR_MUTED_SAGE }}>
                            Your next signature journey begins with a conversation.
                        </p>
                        <div className={`w-16 h-1 my-6 mx-auto bg-gradient-to-r from-[${COLOR_GOLD_START}] to-[${COLOR_GOLD_END}] rounded`}></div>
                    </header>

                    {/* Main Grid: Form (Left) and Info (Right) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">
                        
                        {/* 1. Contact Form (Left Column) */}
                        <div>
                            <h2 className={`text-4xl font-bold mb-8 ${cinzelClassName} tracking-wider`} style={{ color: COLOR_DEEP_TIDE }}>
                                Send A Direct Inquiry
                            </h2>
                            <ContactForm />
                        </div>

                        {/* 2. Contact Information & Map Placeholder (Right Column) */}
                        <div className="space-y-12">
                            
                            <h2 className={`text-4xl font-bold mb-4 ${cinzelClassName} tracking-wider`} style={{ color: COLOR_DEEP_TIDE }}>
                                Reach Our Global Offices
                            </h2>

                            {/* Contact Details */}
                            <div className="space-y-8">
                                <ContactDetail
                                    // USING INLINE SVG COMPONENT
                                    icon={<MailIcon size={24} />}
                                    title="Email Correspondence"
                                    content={<a href="mailto:curation@mireauxtravel.com" className="underline hover:text-opacity-80 transition duration-300">curation@mireauxtravel.com</a>}
                                />
                                <ContactDetail
                                    // USING INLINE SVG COMPONENT
                                    icon={<PhoneIcon size={24} />}
                                    title="Private Line"
                                    content={<a href="tel:+15551234567" className="underline hover:text-opacity-80 transition duration-300">+1 (555) 123-4567</a>}
                                />
                                <ContactDetail
                                    // USING INLINE SVG COMPONENT
                                    icon={<MapPinIcon size={24} />}
                                    title="World Headquarters"
                                    content={
                                        <div className="space-y-1">
                                            <p>100 Mireaux Place, Suite 2100</p>
                                            <p>London, SW1A 0AA, United Kingdom</p>
                                        </div>
                                    }
                                />
                            </div>

                            {/* Map Placeholder */}
                            <div className="rounded-xl overflow-hidden shadow-xl" style={{ border: `1px solid ${COLOR_LIGHT_ACCENT}` }}>
                                <div className={`w-full h-64 flex items-center justify-center ${cinzelClassName} text-2xl tracking-wider`}
                                    style={{ backgroundColor: COLOR_LIGHT_ACCENT, color: COLOR_MUTED_SAGE }}
                                >
                                    Map Placeholder
                                </div>
                            </div>
                        </div>

                    </div>

                </main>
            </div>
        </>
    );
}

export default ContactPage;
