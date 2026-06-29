import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Cpu, 
  HeartHandshake, 
  MapPin, 
  ChevronDown, 
  ChevronUp, 
  Star, 
  PawPrint,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "How does SmartPaw-Tel differ from generic apps like Rover?",
      a: "Unlike generic platforms, SmartPaw-Tel enforces a strict, multi-stage verification process for sitters (including Barangay, NBI, and Police Clearances). We also offer advanced AI Compatibility Matching and an Emergency Blood Donor network built specifically for our local community."
    },
    {
      q: "How are home sitters verified?",
      a: "Sitters must submit valid government IDs and multiple clearance documents. Our administrators manually review these, conduct interviews, and assign a comprehensive Sitter Verification Score (SVS) before granting a verification badge."
    },
    {
      q: "What is the Emergency Blood Donor matching?",
      a: "In emergencies, you can broadcast a blood donor request. Our system instantly matches your pet with nearby, compatible registered donors, allowing for life-saving connections."
    },
    {
      q: "Is there any cost to register?",
      a: "No, registration is completely free for both pet owners and home sitters. Owners only pay when booking sitters."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-amber-200">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-500 p-2.5 rounded-2xl text-white shadow-lg shadow-amber-500/30">
              <PawPrint size={28} />
            </div>
            <span className="text-2xl font-black text-slate-800 tracking-tight">SmartPaw-Tel</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm font-bold text-slate-600 hover:text-amber-500 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-bold text-slate-600 hover:text-amber-500 transition-colors">How it Works</a>
            <div className="h-6 w-px bg-slate-200"></div>
            <Link to="/login" className="text-sm font-bold text-slate-700 hover:text-amber-500 transition-colors">
              Log In
            </Link>
            <Link to="/register/owner" className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md">
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      {/* Dual CTA Hero Section */}
      <section 
        className="relative overflow-hidden w-full"
        style={{
          backgroundImage: "url('/images/image_a493c1.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          minHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] pointer-events-none"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-10 w-full">
          <div className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-md border border-slate-200/50 px-5 py-2.5 rounded-full text-sm font-bold text-slate-700 shadow-sm mx-auto">
            <ShieldCheck size={18} className="text-emerald-500" />
            <span>The Gold Standard in Pet Care Trust</span>
          </div>
          
          <h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-4xl mx-auto"
            style={{ textShadow: '0 4px 20px rgba(255, 255, 255, 0.9)' }}
          >
            Beyond Pet Sitting. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500 drop-shadow-sm">
              Certified Peace of Mind.
            </span>
          </h1>
          
          <p 
            className="text-lg sm:text-xl text-slate-800 max-w-2xl mx-auto font-bold leading-relaxed bg-white/60 p-4 rounded-2xl backdrop-blur-sm"
          >
            Unlike generic platforms, SmartPaw-Tel enforces rigorous multi-stage verification, AI-driven compatibility, and life-saving emergency systems exclusively for our community.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mt-12">
            {/* Owner CTA */}
            <div className="bg-white/95 backdrop-blur-md p-8 rounded-[2rem] border border-slate-200/50 shadow-xl hover:shadow-2xl transition-all flex flex-col items-center space-y-4 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative z-10 w-full text-center">
                <p className="text-xs font-black text-amber-500 uppercase tracking-widest mb-2">For Pet Owners</p>
                <h3 className="text-2xl font-black text-slate-800 mb-6">Looking for Trusted Care?</h3>
                <Link to="/register/owner" className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-500 to-[#f47c00] hover:from-amber-600 hover:to-orange-600 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all">
                  <span>Find a Verified Sitter</span>
                </Link>
              </div>
            </div>

            {/* Sitter CTA */}
            <div className="bg-white/95 backdrop-blur-md p-8 rounded-[2rem] border border-slate-200/50 shadow-xl hover:shadow-2xl transition-all flex flex-col items-center space-y-4 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative z-10 w-full text-center">
                <p className="text-xs font-black text-emerald-500 uppercase tracking-widest mb-2">For Professionals</p>
                <h3 className="text-2xl font-black text-slate-800 mb-6">Want to Offer Sitting?</h3>
                <Link to="/register/sitter" className="w-full flex items-center justify-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all">
                  <span>Become a Verified Sitter</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars Section */}
      <section id="features" className="bg-slate-900 py-24 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Four Pillars of Uncompromised Safety
            </h2>
            <p className="text-lg text-slate-400 font-medium">
              We go layers deeper than standard marketplaces to guarantee your pet's security.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pillar 1 */}
            <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700/50">
              <div className="bg-emerald-500/20 text-emerald-400 p-4 rounded-2xl w-fit mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Multi-Stage Verification</h3>
              <p className="text-slate-400 leading-relaxed">
                Sitters undergo rigorous manual vetting, including government ID, NBI/Police Clearances, and competency interviews. We score them to compute a transparent Sitter Verification Score (SVS).
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700/50">
              <div className="bg-blue-500/20 text-blue-400 p-4 rounded-2xl w-fit mb-6">
                <Cpu size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-3">AI Compatibility Matching</h3>
              <p className="text-slate-400 leading-relaxed">
                Our algorithm doesn't just match by proximity. It pairs sitters based on your pet's exact needs: medical conditions, temperament, breed size, and the sitter's specific proven skills.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700/50">
              <div className="bg-amber-500/20 text-amber-400 p-4 rounded-2xl w-fit mb-6">
                <Clock size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Proof-Based Monitoring</h3>
              <p className="text-slate-400 leading-relaxed mb-4">
                No more wondering. Receive timestamped, immutable logs with photo evidence for every feeding, walk, and medication administration. 
              </p>
              <div className="bg-slate-900 rounded-xl p-3 flex items-center space-x-3 border border-slate-700">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span className="text-xs font-mono text-slate-300">10:45 AM - Meds Administered</span>
                <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded ml-auto">Proof Attached</span>
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700/50">
              <div className="bg-rose-500/20 text-rose-400 p-4 rounded-2xl w-fit mb-6">
                <HeartHandshake size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Emergency Blood Donors</h3>
              <p className="text-slate-400 leading-relaxed mb-4">
                Access a localized, rapidly responsive network of pet owners willing to volunteer their pets as blood donors when critical emergencies strike.
              </p>
              <div className="bg-slate-900 rounded-xl p-3 flex items-center space-x-3 border border-rose-900/50">
                <AlertCircle size={16} className="text-rose-400" />
                <span className="text-xs font-bold text-rose-100">URGENT: DEA 1.1 Match Found Nearby</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="how-it-works" className="bg-white py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between px-8 py-6 text-left bg-white hover:bg-slate-50 transition-colors"
                >
                  <span className="font-bold text-lg text-slate-800">{faq.q}</span>
                  {openFaq === i ? <ChevronUp size={24} className="text-slate-400" /> : <ChevronDown size={24} className="text-slate-400" />}
                </button>
                {openFaq === i && (
                  <div className="px-8 pb-6 bg-white">
                    <div className="h-px w-full bg-slate-100 mb-6"></div>
                    <p className="text-slate-600 font-medium leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="flex items-center justify-center space-x-3">
            <div className="bg-amber-500 p-2 rounded-xl text-white">
              <PawPrint size={20} />
            </div>
            <span className="text-xl font-black text-slate-800 tracking-tight">SmartPaw-Tel</span>
          </div>
          <p className="text-slate-500 font-medium">
            Setting the standard for trusted pet care.
          </p>
          <div className="pt-8 flex justify-center space-x-6 text-sm font-bold text-slate-400">
            <Link to="/register/owner" className="hover:text-amber-500 transition-colors">Register Pet</Link>
            <Link to="/register/sitter" className="hover:text-amber-500 transition-colors">Apply as Sitter</Link>
            <Link to="/login" className="hover:text-amber-500 transition-colors">Login</Link>
          </div>
          <p className="text-slate-400 text-xs mt-8">
            &copy; {new Date().getFullYear()} SmartPaw-Tel. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
