import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Search, MessageSquare, Calendar, ShieldCheck, MapPin, Star, Zap } from 'lucide-react';

const AboutUs: React.FC = () => {
  return (
    <div className="space-y-20 pb-24">
      {/* Hero Section */}
      <section className="relative min-h-[400px] rounded-[3rem] overflow-hidden flex flex-col items-center justify-center text-white px-6 py-16 shadow-2xl">
        <div className="absolute inset-0 bg-slate-950">
          <img 
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&q=80&w=2000" 
            alt="About Us Background" 
            className="w-full h-full object-cover opacity-30"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/50 to-slate-950" />
        </div>
        
        <div className="relative z-10 text-center space-y-6 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-sm font-bold uppercase tracking-widest">
              <Sparkles size={16} />
              About SmartLocal
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.1]">
              Know More About <span className="text-brand-400">SmartLocal</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Section 1: What we do */}
      <section className="space-y-12 max-w-5xl mx-auto">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Our website provides this service.</h2>
          <div className="h-1.5 w-24 bg-brand-500 mx-auto rounded-full" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 text-brand-500 rounded-2xl flex items-center justify-center">
              <Zap size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Connecting Experts</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              SmartLocal ek aisa platform hai jo aapko aapke area ke sabse behtareen aur trusted professionals se connect karta hai. Chahe aapko ghar ki repair karwani ho ya koi personal service chahiye, hum sahi expert dhoondhne mein aapki madad karte hain.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-2xl flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Building Trust</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Humara kaam sirf service provide karna nahi, balki ek bharosemand community banana hai. Hum providers ko verify karte hain aur unke reviews dikhate hain taaki aap bina kisi chinta ke unhe book kar sakein.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: What we provide */}
      <section className="space-y-12 max-w-5xl mx-auto">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">What services do we provide?</h2>
          <div className="h-1.5 w-24 bg-brand-500 mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Verified Professionals',
              desc: 'Plumbers, Electricians, Trainers, aur bohot kuch - sab verified aur experienced.',
              icon: Star,
              color: 'text-amber-500',
              bg: 'bg-amber-50 dark:bg-amber-900/20'
            },
            {
              title: 'Real-time Chat',
              desc: 'Providers se direct baat karein, details share karein aur quotes lein.',
              icon: MessageSquare,
              color: 'text-brand-500',
              bg: 'bg-brand-50 dark:bg-brand-900/20'
            },
            {
              title: 'Easy Booking',
              desc: 'Apne pasand ke time par service book karein aur dashboard se manage karein.',
              icon: Calendar,
              color: 'text-emerald-500',
              bg: 'bg-emerald-50 dark:bg-emerald-900/20'
            },
            {
              title: 'Location Search',
              desc: 'Aapke current location ke paas jo services hain, unhe asani se dhoondhein.',
              icon: MapPin,
              color: 'text-rose-500',
              bg: 'bg-rose-50 dark:bg-rose-900/20'
            },
            {
              title: 'Smart Search',
              desc: 'Hamara advanced search system aapko wahi dikhata hai jo aap dhoondh rahe hain.',
              icon: Search,
              color: 'text-blue-500',
              bg: 'bg-blue-50 dark:bg-blue-900/20'
            },
            {
              title: 'AI Recommendations',
              desc: 'Aapki preferences ke hisaab se hum aapko best experts suggest karte hain.',
              icon: Sparkles,
              color: 'text-purple-500',
              bg: 'bg-purple-50 dark:bg-purple-900/20'
            }
          ].map((item) => (
            <div key={item.title} className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-4">
              <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center`}>
                <item.icon size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 dark:text-white">{item.title}</h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simple CTA */}
      <section className="bg-brand-500 rounded-[3rem] p-12 text-center text-white space-y-6 shadow-xl shadow-brand-500/20">
        <h2 className="text-3xl font-bold">Ready to experience the best local services?</h2>
        <p className="text-brand-100 max-w-xl mx-auto">Join SmartLocal today and connect with the experts you need.</p>
        <div className="flex justify-center">
          <button className="px-10 py-4 bg-white text-brand-600 rounded-2xl font-bold hover:bg-brand-50 transition-all shadow-lg">
            Get Started Now
          </button>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
