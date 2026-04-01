import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { UserProfile, Review } from '../types';
import { Star, MapPin, Clock, MessageSquare, Calendar, ChevronRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { format, addDays, startOfToday } from 'date-fns';
import { toast } from 'sonner';
import { Skeleton } from '../components/ui/Skeleton';

const ServiceDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const timeSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'];

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProvider(docSnap.data() as UserProfile);
        }

        const reviewsQuery = query(
          collection(db, 'reviews'),
          where('providerId', '==', id),
          orderBy('createdAt', 'desc')
        );
        const reviewsSnap = await getDocs(reviewsQuery);
        setReviews(reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
      } catch (error) {
        console.error("Error fetching provider details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleBooking = async () => {
    if (!user || !provider || !selectedSlot) return;
    setBookingLoading(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        customerId: user.uid,
        providerId: provider.uid,
        serviceCategory: provider.category,
        date: format(selectedDate, 'yyyy-MM-dd'),
        timeSlot: selectedSlot,
        status: 'pending',
        totalPrice: provider.pricePerHour,
        createdAt: new Date().toISOString()
      });
      toast.success('Booking confirmed successfully!');
      navigate('/bookings');
    } catch (error) {
      toast.error('Failed to book service. Please try again.');
      console.error("Booking error:", error);
    } finally {
      setBookingLoading(false);
    }
  };

  const startChat = async () => {
    if (!user || !provider) return;
    // Simple chat logic: check if chat exists or create new
    const chatId = [user.uid, provider.uid].sort().join('_');
    navigate(`/chat/${chatId}`);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <Skeleton className="w-40 h-40 rounded-[2rem]" />
              <div className="space-y-4 flex-grow">
                <Skeleton className="h-10 w-1/2" />
                <Skeleton className="h-6 w-1/4" />
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 h-[400px]">
            <Skeleton className="h-full w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!provider) return <div className="text-center py-20 dark:text-white">Provider not found.</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
      {/* Left Column: Info */}
      <div className="lg:col-span-2 space-y-8">
        <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-400 to-brand-600 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-500" />
              <img
                src={provider.photoUrl || `https://picsum.photos/seed/${provider.uid}/400/400`}
                alt={provider.name}
                className="relative w-40 h-40 rounded-[2rem] object-cover shadow-xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-3 flex-grow">
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{provider.name}</h1>
                <ShieldCheck className="text-brand-500" size={28} />
              </div>
              <p className="text-brand-600 font-bold text-xl tracking-wide uppercase text-sm">{provider.category}</p>
              <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400 font-medium">
                <div className="flex items-center gap-1.5">
                  <Star className="text-yellow-400 fill-current" size={18} />
                  <span className="font-bold text-slate-900 dark:text-white text-base">{provider.rating?.toFixed(1) || 'New'}</span>
                  <span className="text-slate-400 dark:text-slate-500">({provider.reviewCount || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin size={18} className="text-brand-400" />
                  <span>{provider.location?.address || 'Nearby'}</span>
                </div>
              </div>
            </div>
            <div className="text-right bg-slate-50 dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700">
              <p className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">${provider.pricePerHour}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">per hour</p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">About</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
              {provider.bio || 'Professional service provider with years of experience in the field. Committed to providing high-quality service and customer satisfaction.'}
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={startChat}
              className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white py-5 rounded-2xl font-bold hover:bg-brand-50 dark:hover:bg-brand-900/20 hover:text-brand-600 transition-all flex items-center justify-center gap-3 border border-slate-200/50 dark:border-slate-700/50"
            >
              <MessageSquare size={22} />
              Chat with Provider
            </button>
          </div>
        </section>

        {/* Reviews Section */}
        <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Customer Reviews</h2>
          {reviews.length > 0 ? (
            <div className="space-y-8">
              {reviews.map(review => (
                <div key={review.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 pb-8 last:pb-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          className={i < review.rating ? 'text-yellow-400 fill-current' : 'text-slate-200 dark:text-slate-700'}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{format(new Date(review.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-slate-400 dark:text-slate-500 font-medium">No reviews yet. Be the first to book!</p>
            </div>
          )}
        </section>
      </div>

      {/* Right Column: Booking */}
      <div className="space-y-8">
        <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 sticky top-24 space-y-10">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-900 dark:text-white">
              <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded-xl">
                <Calendar className="text-brand-600" size={24} />
              </div>
              Book Service
            </h2>
            
            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Date</p>
              <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-2 px-2">
                {[0, 1, 2, 3, 4, 5, 6].map(i => {
                  const date = addDays(startOfToday(), i);
                  const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedDate(date)}
                      className={`flex flex-col items-center min-w-[70px] py-4 rounded-2xl transition-all border-2 ${
                        isSelected 
                          ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none' 
                          : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-bold opacity-70 mb-1">{format(date, 'EEE')}</span>
                      <span className="text-xl font-bold">{format(date, 'd')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Time Slot</p>
              <div className="grid grid-cols-2 gap-3">
                {timeSlots.map(slot => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-4 rounded-xl text-xs font-bold transition-all border-2 ${
                      selectedSlot === slot 
                        ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none' 
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Service Fee</span>
                <span className="font-bold text-slate-900 dark:text-white">${provider.pricePerHour}</span>
              </div>
              <div className="flex justify-between items-center text-xl font-bold">
                <span className="text-slate-900 dark:text-white">Total</span>
                <span className="text-brand-600">${provider.pricePerHour}</span>
              </div>
            </div>
            
            <button
              onClick={handleBooking}
              disabled={!selectedSlot || bookingLoading}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-5 rounded-[1.5rem] font-bold shadow-xl shadow-slate-200 dark:shadow-none hover:bg-slate-800 dark:hover:bg-slate-100 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3 group"
            >
              {bookingLoading ? 'Booking...' : 'Confirm Booking'}
              {!bookingLoading && <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />}
            </button>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center font-medium">No payment required now. Pay after service completion.</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ServiceDetails;
