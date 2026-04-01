import React from 'react';
import { Link } from 'react-router-dom';
import { UserProfile } from '../types';
import { Star, MapPin, Clock, Heart } from 'lucide-react';
import { motion } from 'motion/react';

interface ServiceCardProps {
  service: UserProfile;
  onFavorite?: () => void;
  isFavorite?: boolean;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, onFavorite, isFavorite }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="bg-white dark:bg-slate-800 rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/40 dark:shadow-none hover:shadow-2xl hover:shadow-slate-300/50 transition-all duration-500 relative group flex flex-col h-full"
    >
      {onFavorite && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onFavorite();
          }}
          className={`absolute top-5 left-5 z-20 p-3 rounded-2xl backdrop-blur-md transition-all duration-300 ${
            isFavorite 
              ? 'bg-red-500 text-white shadow-lg shadow-red-200 border-red-400' 
              : 'bg-white/80 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 hover:text-red-500 hover:bg-white dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-700'
          }`}
        >
          <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      )}
      <Link to={`/service/${service.uid}`} className="flex flex-col h-full">
        <div className="relative h-56 bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
          <img
            src={service.photoUrl || `https://picsum.photos/seed/${service.uid}/400/300`}
            alt={service.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-5 right-5 z-20 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md px-3 py-1.5 rounded-2xl flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white shadow-xl border border-white dark:border-slate-700">
            <Star size={16} className="text-amber-400 fill-amber-400" />
            <span>{service.rating?.toFixed(1) || 'New'}</span>
          </div>
          
          <div className="absolute bottom-5 left-5 z-20 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
            <span className="bg-brand-500 text-white px-4 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg">
              View Details
            </span>
          </div>
        </div>
        
        <div className="p-8 flex flex-col flex-grow space-y-6">
          <div className="flex justify-between items-start gap-4">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight line-clamp-1 tracking-tight">{service.name}</h3>
              <div className="flex items-center gap-2">
                <span className="inline-flex px-3 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-[10px] font-bold uppercase tracking-widest border border-brand-100/50 dark:border-brand-900/50">
                  {service.category}
                </span>
              </div>
            </div>
            <div className="text-right shrink-0 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-2xl border border-slate-100 dark:border-slate-700">
              <p className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">${service.pricePerHour}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">/ hr</p>
            </div>
          </div>

          <p className="text-base text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed flex-grow font-medium">
            {service.bio || 'Professional service provider ready to help you with your needs.'}
          </p>

          <div className="pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 font-bold text-[11px] uppercase tracking-widest">
              <MapPin size={16} className="text-brand-400" />
              <span className="line-clamp-1 max-w-[120px]">{service.location?.address || 'Nearby'}</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-emerald-100/50 dark:border-emerald-900/50">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Available</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ServiceCard;
