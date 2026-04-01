import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, limit, updateDoc, doc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile, ExternalService } from '../types';
import ServiceCard from '../components/ServiceCard';
import { Search, Sparkles, MapPin, ExternalLink, RefreshCcw, ArrowRight, ChevronRight, Filter, SlidersHorizontal, ArrowUpDown, DollarSign, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getServiceRecommendations, getIPLocation, getCurrentLocation, fetchLocalServicesFromMaps } from '../lib/gemini';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner';
import { ServiceCardSkeleton } from '../components/ui/Skeleton';

const Home: React.FC = () => {
  const { profile, user } = useAuth();
  const [services, setServices] = useState<UserProfile[]>([]);
  const [externalServices, setExternalServices] = useState<ExternalService[]>([]);
  const [recommendations, setRecommendations] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<{ lat: number, lng: number, address: string } | null>(null);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('rating_desc');
  const [minRating, setMinRating] = useState<number>(0);

  const categories = ['Plumber', 'Electrician', 'Tutor', 'Cleaning', 'Beauty', 'Fitness'];

  useEffect(() => {
    const initLocation = async () => {
      const loc = await getIPLocation();
      if (loc) setLocation(loc);
    };
    initLocation();
  }, []);

  const handleFetchLocation = async () => {
    setFetchingLocation(true);
    const loc = await getCurrentLocation();
    if (loc) setLocation(loc);
    setFetchingLocation(false);
  };

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        // Internal services
        let q = query(
          collection(db, 'users'),
          where('role', '==', 'provider')
        );

        if (selectedCategory) {
          q = query(q, where('category', '==', selectedCategory));
        }

        q = query(q, limit(20));

        let snapshot;
        try {
          snapshot = await getDocs(q);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, 'users');
          return;
        }
        
        const fetchedServices = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as unknown as UserProfile));
        setServices(fetchedServices);

        // AI Recommendations
        if (profile) {
          try {
            const pref = `User likes ${profile.category || 'home services'}.`;
            const locStr = location ? `${location.address} (${location.lat}, ${location.lng})` : 'unknown';
            const recIds = await getServiceRecommendations(pref, fetchedServices.map(s => ({ id: s.uid, category: s.category, bio: s.bio })), locStr);
            const recs = fetchedServices.filter(s => recIds.includes(s.uid));
            setRecommendations(recs);
          } catch (error) {
            console.warn("AI Recommendations failed:", error);
          }
        }

        // External services from Google Maps
        if (location) {
          try {
            const mapsServices = await fetchLocalServicesFromMaps(activeSearchQuery || selectedCategory || 'Home Services', location.lat, location.lng);
            setExternalServices(mapsServices);
          } catch (error) {
            console.warn("Google Maps fetch failed:", error);
          }
        }
      } catch (error) {
        console.error("Error in fetchServices:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [profile, location, selectedCategory, activeSearchQuery]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    setActiveSearchQuery(searchQuery);
    
    // If search query matches a category, select it
    const matchedCategory = categories.find(c => c.toLowerCase() === searchQuery.toLowerCase());
    if (matchedCategory) {
      setSelectedCategory(matchedCategory);
    }
    
    toast.info(`Searching for "${searchQuery || 'everything'}"...`);
  };

  const toggleFavorite = async (serviceId: string) => {
    if (!user || !profile) return;
    const isFav = profile.favorites?.includes(serviceId);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        favorites: isFav ? arrayRemove(serviceId) : arrayUnion(serviceId)
      });
      if (isFav) {
        toast.success('Removed from favorites');
      } else {
        toast.success('Added to favorites');
      }
    } catch (error) {
      toast.error('Failed to update favorites');
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const filteredServices = services.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(activeSearchQuery.toLowerCase()) || 
                         s.category?.toLowerCase().includes(activeSearchQuery.toLowerCase()) ||
                         s.bio?.toLowerCase().includes(activeSearchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || s.category === selectedCategory;
    const matchesMinPrice = minPrice === '' || s.pricePerHour >= Number(minPrice);
    const matchesMaxPrice = maxPrice === '' || s.pricePerHour <= Number(maxPrice);
    const matchesRating = (s.rating || 0) >= minRating;
    return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice && matchesRating;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return a.pricePerHour - b.pricePerHour;
    if (sortBy === 'price_desc') return b.pricePerHour - a.pricePerHour;
    if (sortBy === 'rating_desc') return (b.rating || 0) - (a.rating || 0);
    return 0;
  });

  return (
    <div className="space-y-16 pb-24">
      {/* Hero Section */}
      <section className="relative min-h-[400px] rounded-[2.5rem] overflow-hidden flex flex-col items-center justify-center text-white px-6 py-16 shadow-2xl shadow-brand-200/50">
        <div className="absolute inset-0 bg-slate-900">
          <img 
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6958?auto=format&fit=crop&q=80&w=2000" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/50 to-slate-900" />
        </div>
        
        <div className="relative z-10 text-center space-y-8 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              Find the <span className="text-brand-400">Perfect</span> Expert for Your Home
            </h1>
            <p className="text-lg md:text-xl text-slate-300 font-medium max-w-xl mx-auto">
              Connect with trusted local professionals for everything from plumbing to personal training.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-xl mx-auto group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-400 to-brand-600 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
            <form 
              onSubmit={handleSearch}
              className="relative flex items-center bg-white dark:bg-slate-800 rounded-[1.8rem] p-2 shadow-2xl"
            >
              <Search className="ml-4 text-slate-400" size={24} />
              <input
                type="text"
                placeholder="What service do you need today?"
                className="w-full pl-4 pr-6 py-4 bg-transparent text-slate-900 dark:text-white text-lg focus:outline-none placeholder:text-slate-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button 
                type="submit"
                className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white px-6 md:px-8 py-3 md:py-4 rounded-[1.2rem] md:rounded-[1.4rem] font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-all text-sm md:text-base"
              >
                Search
              </button>
            </form>
          </motion.div>

          {location && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2 text-sm font-medium text-slate-200">
                <MapPin size={16} className="text-brand-400" />
                <span>{location.address}</span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleFetchLocation}
                  disabled={fetchingLocation}
                  className="flex items-center gap-2 text-xs font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all disabled:opacity-50 border border-white/10"
                >
                  <RefreshCcw size={14} className={fetchingLocation ? 'animate-spin' : ''} />
                  {fetchingLocation ? 'Locating...' : 'Update Location'}
                </button>
              </div>
              {location.address.includes('(Default)') && (
                <p className="text-xs text-brand-300 font-medium animate-pulse">
                  Showing default location. Update for local results!
                </p>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-8">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Explore Categories</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Find exactly what you're looking for</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all border-2 ${
                showFilters 
                  ? 'bg-brand-50 dark:bg-brand-900/20 border-brand-200 dark:border-brand-800 text-brand-600' 
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>
            <button className="hidden sm:flex items-center gap-2 text-brand-600 font-bold text-sm hover:text-brand-700 transition-colors group">
              See All <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-slate-200 dark:bg-slate-800/50 rounded-[2rem] p-8 border border-slate-300 dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <DollarSign size={14} />
                    Price Range ($)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-300 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 outline-none transition-all text-sm font-bold dark:text-white"
                    />
                    <span className="text-slate-300 dark:text-slate-700">—</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-300 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 outline-none transition-all text-sm font-bold dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ArrowUpDown size={14} />
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-brand-300 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 outline-none transition-all text-sm font-bold appearance-none cursor-pointer dark:text-white"
                  >
                    <option value="rating_desc">Top Rated First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Star size={14} className="text-amber-500" />
                    Minimum Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[0, 3, 4, 4.5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setMinRating(rating)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                          minRating === rating
                            ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200 dark:shadow-none'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-amber-300'
                        }`}
                      >
                        {rating === 0 ? 'All' : `${rating}+`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                      setSortBy('rating_desc');
                      setSearchQuery('');
                      setSelectedCategory(null);
                      setMinRating(0);
                    }}
                    className="w-full px-6 py-3 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    Reset All
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3 overflow-x-auto pb-6 no-scrollbar -mx-4 px-4">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-8 py-3.5 rounded-2xl text-sm font-bold transition-all whitespace-nowrap border-2 ${
              !selectedCategory 
                ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            All Services
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-8 py-3.5 rounded-2xl text-sm font-bold transition-all whitespace-nowrap border-2 ${
                selectedCategory === cat 
                  ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none' 
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* AI Recommendations */}
      {recommendations.length > 0 && (
        <section className="space-y-8 bg-brand-50/50 dark:bg-brand-900/10 -mx-6 px-6 py-12 rounded-[3rem] border border-brand-100/50 dark:border-brand-900/20">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <Sparkles className="text-brand-500" size={28} />
                Smart Picks
              </h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">AI-powered recommendations based on your profile</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommendations.map(service => (
              <ServiceCard key={service.uid} service={service} onFavorite={() => toggleFavorite(service.uid)} isFavorite={profile?.favorites?.includes(service.uid)} />
            ))}
          </div>
        </section>
      )}

      {/* Internal Services Grid */}
      <section className="space-y-10">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {selectedCategory ? `${selectedCategory} Experts` : 'Featured Professionals'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Top-rated experts in your area</p>
          </div>
          <button className="flex items-center gap-2 text-brand-600 font-bold text-sm hover:text-brand-700 transition-colors group">
            View All <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <ServiceCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map(service => (
              <ServiceCard key={service.uid} service={service} onFavorite={() => toggleFavorite(service.uid)} isFavorite={profile?.favorites?.includes(service.uid)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-slate-200 dark:bg-slate-800/50 rounded-[3rem] border-2 border-dashed border-slate-300 dark:border-slate-700">
            <div className="max-w-md mx-auto space-y-6">
              <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto shadow-xl">
                <Search size={40} className="text-slate-300 dark:text-slate-700" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">No services found</h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Try adjusting your search or category filters to find what you're looking for.</p>
              </div>
              <button 
                onClick={() => {setSearchQuery(''); setActiveSearchQuery(''); setSelectedCategory(null);}}
                className="px-8 py-3.5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-xl shadow-slate-200 dark:shadow-none"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}
      </section>

      {/* External Google Maps Services */}
      {externalServices.length > 0 ? (
        <section className="space-y-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <MapPin className="text-brand-500" size={28} />
              Nearby on Maps
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Local businesses from Google Maps</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {externalServices.map(service => (
              <motion.div 
                key={service.id} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 p-5 space-y-4 card-hover"
              >
                <div className="relative h-40 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden">
                  <img src={service.photoUrl} alt={service.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute top-3 right-3 glass px-2 py-1 rounded-lg text-[10px] font-bold text-brand-600 uppercase tracking-wider">
                    Google Maps
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="space-y-0.5">
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg line-clamp-1">{service.name}</h3>
                    <p className="text-xs text-brand-600 font-bold uppercase tracking-wider">{service.category}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium">
                    <MapPin size={14} className="text-slate-300 dark:text-slate-700" />
                    <span className="line-clamp-1">{service.address}</span>
                  </div>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(service.name + ' ' + service.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white py-3.5 rounded-xl text-xs font-bold hover:bg-brand-50 dark:hover:bg-brand-900/20 hover:text-brand-600 transition-all flex items-center justify-center gap-2 border border-slate-100 dark:border-slate-700"
                >
                  View on Maps
                  <ExternalLink size={14} />
                </a>
              </motion.div>
            ))}
          </div>
        </section>
      ) : location && !loading && (
        <section className="text-center py-20 bg-slate-200 dark:bg-slate-800/50 rounded-[2.5rem] border-2 border-dashed border-slate-300 dark:border-slate-700">
          <div className="max-w-xs mx-auto space-y-4">
            <MapPin className="mx-auto text-slate-300 dark:text-slate-700" size={48} />
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">No nearby businesses</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">We couldn't find any external services near your current location.</p>
            </div>
            <button 
              onClick={handleFetchLocation}
              className="text-brand-600 font-bold text-sm hover:underline"
            >
              Try refreshing location
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
