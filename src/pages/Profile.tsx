import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { doc, updateDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { User, Mail, Briefcase, DollarSign, MapPin, ShieldCheck, Save, Star, Heart, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
import ServiceCard from '../components/ServiceCard';
import { toast } from 'sonner';
import { Skeleton, ServiceCardSkeleton } from '../components/ui/Skeleton';

const Profile: React.FC = () => {
  const { profile, user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [favorites, setFavorites] = useState<UserProfile[]>([]);
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    bio: profile?.bio || '',
    category: profile?.category || '',
    pricePerHour: profile?.pricePerHour || 0,
    address: profile?.location?.address || ''
  });
  const [loading, setLoading] = useState(false);
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!profile?.favorites?.length) {
        setFavorites([]);
        return;
      }
      setFavoritesLoading(true);
      try {
        const q = query(collection(db, 'users'), where('uid', 'in', profile.favorites));
        const snapshot = await getDocs(q);
        setFavorites(snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as unknown as UserProfile)));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'users');
      } finally {
        setFavoritesLoading(false);
      }
    };
    fetchFavorites();
  }, [profile?.favorites]);

  const handleSave = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        name: formData.name,
        bio: formData.bio,
        category: formData.category,
        pricePerHour: Number(formData.pricePerHour),
        'location.address': formData.address
      });
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
      handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-24">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-10 items-center md:items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-50 dark:bg-brand-900/20 rounded-full -mr-32 -mt-32 opacity-50" />
        
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-brand-400 to-brand-600 rounded-[2.2rem] blur opacity-25 group-hover:opacity-40 transition duration-500" />
          <img
            src={profile.photoUrl || `https://picsum.photos/seed/${profile.uid}/200/200`}
            alt={profile.name}
            className="relative w-44 h-44 rounded-[2rem] object-cover shadow-2xl"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-3 -right-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-3 rounded-2xl shadow-xl border-4 border-white dark:border-slate-900">
            <User size={24} />
          </div>
        </div>

        <div className="flex-grow space-y-6 text-center md:text-left relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{profile.name}</h1>
                <ShieldCheck className="text-brand-500" size={32} />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">{profile.email}</p>
            </div>
            <button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              disabled={loading}
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-10 py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 dark:shadow-none hover:bg-slate-800 dark:hover:bg-slate-100 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-3"
            >
              {loading ? 'Saving...' : isEditing ? <><Save size={20} /> Save Changes</> : 'Edit Profile'}
            </button>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <span className="px-5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-bold uppercase tracking-widest">
              {profile.role}
            </span>
            {profile.role === 'provider' && (
              <>
                <span className="px-5 py-1.5 bg-brand-50 dark:bg-brand-900/20 text-brand-600 rounded-full text-xs font-bold uppercase tracking-widest">
                  {profile.category}
                </span>
                <div className="flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
                  <Star className="text-yellow-400 fill-current" size={20} />
                  <span>{profile.rating?.toFixed(1) || 'New'}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Personal Information</h2>
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Full Name</label>
              <div className="relative group">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
                <input
                  type="text"
                  disabled={!isEditing}
                  className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none disabled:opacity-60 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Location</label>
              <div className="relative group">
                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
                <input
                  type="text"
                  disabled={!isEditing}
                  className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none disabled:opacity-60 dark:text-white"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
          </div>
        </section>

        {profile.role === 'provider' && (
          <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Professional Details</h2>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Category</label>
                <div className="relative group">
                  <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
                  <input
                    type="text"
                    disabled={!isEditing}
                    className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none disabled:opacity-60 dark:text-white"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hourly Rate ($)</label>
                <div className="relative group">
                  <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
                  <input
                    type="number"
                    disabled={!isEditing}
                    className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none disabled:opacity-60 dark:text-white"
                    value={formData.pricePerHour}
                    onChange={(e) => setFormData({ ...formData, pricePerHour: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="md:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Bio / Description</h2>
          <textarea
            disabled={!isEditing}
            rows={5}
            className="w-full p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none disabled:opacity-60 resize-none text-lg leading-relaxed dark:text-white"
            placeholder="Tell us about yourself or your services..."
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          />
        </section>

        {favoritesLoading ? (
          <section className="md:col-span-2 space-y-10 pt-8">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-2xl" />
              <Skeleton className="h-10 w-64" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {[1, 2].map(i => (
                <ServiceCardSkeleton key={i} />
              ))}
            </div>
          </section>
        ) : favorites.length > 0 && (
          <section className="md:col-span-2 space-y-10 pt-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-2xl">
                <Heart className="text-red-500 fill-current" size={28} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">My Favorite Services</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {favorites.map(service => (
                <ServiceCard key={service.uid} service={service} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Profile;
