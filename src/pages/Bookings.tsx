import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, addDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Booking, UserProfile } from '../types';
import { Calendar, Clock, MapPin, Star, MessageSquare, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Skeleton } from '../components/ui/Skeleton';

const Bookings: React.FC = () => {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<(Booking & { provider?: UserProfile; customer?: UserProfile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'confirmed' | 'completed' | 'cancelled'>('pending');

  useEffect(() => {
    if (!user) return;

    const field = profile?.role === 'provider' ? 'providerId' : 'customerId';
    const q = query(
      collection(db, 'bookings'),
      where(field, '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const bookingsData = await Promise.all(snapshot.docs.map(async (bookingDoc) => {
        const data = bookingDoc.data() as Booking;
        const otherUserId = profile?.role === 'provider' ? data.customerId : data.providerId;
        const otherUserDoc = await getDoc(doc(db, 'users', otherUserId));
        const otherUser = otherUserDoc.exists() ? otherUserDoc.data() as UserProfile : undefined;
        
        return {
          id: bookingDoc.id,
          ...data,
          [profile?.role === 'provider' ? 'customer' : 'provider']: otherUser
        };
      }));
      setBookings(bookingsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, profile]);

  const updateStatus = async (bookingId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status });
      toast.success(`Booking ${status} successfully`);
    } catch (error) {
      toast.error('Failed to update booking status');
      console.error("Error updating status:", error);
    }
  };

  const filteredBookings = bookings.filter(b => b.status === activeTab);

  if (loading) {
    return (
      <div className="space-y-12 pb-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-14 w-full md:w-96 rounded-[1.5rem]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 4].map(i => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 space-y-8">
              <div className="flex items-start justify-between">
                <div className="flex gap-6">
                  <Skeleton className="w-20 h-20 rounded-[1.5rem]" />
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
                <Skeleton className="h-8 w-16" />
              </div>
              <div className="grid grid-cols-2 gap-6 py-6 border-y border-slate-50 dark:border-slate-800">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
              </div>
              <div className="flex gap-4">
                <Skeleton className="h-12 flex-1 rounded-2xl" />
                <Skeleton className="h-12 flex-1 rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const [reviewBooking, setReviewBooking] = useState<(Booking & { provider?: UserProfile; customer?: UserProfile }) | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const submitReview = async () => {
    if (!reviewBooking || !user) return;
    try {
      await addDoc(collection(db, 'reviews'), {
        bookingId: reviewBooking.id,
        customerId: user.uid,
        providerId: reviewBooking.providerId,
        rating,
        comment,
        createdAt: new Date().toISOString()
      });
      await updateDoc(doc(db, 'bookings', reviewBooking.id), { status: 'completed' });
      toast.success('Review submitted! Thank you for your feedback.');
      setReviewBooking(null);
      setRating(5);
      setComment('');
    } catch (error) {
      toast.error('Failed to submit review');
      console.error("Error submitting review:", error);
    }
  };

  return (
    <div className="space-y-12 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">My Bookings</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your service appointments and history</p>
        </div>
        <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-[1.5rem] overflow-x-auto no-scrollbar border border-slate-200/50 dark:border-slate-700/50">
          {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-3 rounded-2xl text-xs font-bold transition-all whitespace-nowrap tracking-widest uppercase ${
                activeTab === tab 
                  ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xl shadow-slate-200/50 dark:shadow-none' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {filteredBookings.length > 0 ? (
            filteredBookings.map(booking => (
              <div key={booking.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-8 relative overflow-hidden group">
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 opacity-10 ${
                  booking.status === 'confirmed' ? 'bg-green-500' :
                  booking.status === 'pending' ? 'bg-yellow-500' :
                  booking.status === 'completed' ? 'bg-brand-500' :
                  'bg-red-500'
                }`} />

                <div className="flex items-start justify-between relative z-10">
                  <div className="flex gap-6">
                    <div className="relative">
                      <img
                        src={(profile?.role === 'provider' ? booking.customer?.photoUrl : booking.provider?.photoUrl) || `https://picsum.photos/seed/${booking.id}/100/100`}
                        alt="User"
                        className="w-20 h-20 rounded-[1.5rem] object-cover shadow-xl"
                        referrerPolicy="no-referrer"
                      />
                      <div className={`absolute -bottom-2 -right-2 p-1.5 rounded-lg border-2 border-white dark:border-slate-900 shadow-lg ${
                        booking.status === 'confirmed' ? 'bg-green-500' :
                        booking.status === 'pending' ? 'bg-yellow-500' :
                        booking.status === 'completed' ? 'bg-brand-500' :
                        'bg-red-500'
                      }`}>
                        {booking.status === 'confirmed' ? <CheckCircle2 size={12} className="text-white" /> :
                         booking.status === 'pending' ? <Clock size={12} className="text-white" /> :
                         booking.status === 'completed' ? <Star size={12} className="text-white" /> :
                         <XCircle size={12} className="text-white" />}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {profile?.role === 'provider' ? booking.customer?.name : booking.provider?.name}
                      </h3>
                      <p className="text-xs text-brand-600 font-bold uppercase tracking-widest">{booking.serviceCategory}</p>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100 mt-2">
                        <Star size={16} className="text-yellow-400 fill-current" />
                        <span>{profile?.role === 'provider' ? 'Customer' : (booking.provider?.rating?.toFixed(1) || 'New')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">${booking.totalPrice}</p>
                    <span className={`inline-block text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest ${
                      booking.status === 'confirmed' ? 'bg-green-50 dark:bg-green-900/20 text-green-600' :
                      booking.status === 'pending' ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600' :
                      booking.status === 'completed' ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' :
                      'bg-red-50 dark:bg-red-900/20 text-red-600'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 py-6 border-y border-slate-50 dark:border-slate-800 relative z-10">
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-400">
                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <Calendar size={18} className="text-slate-400" />
                    </div>
                    <span>{format(new Date(booking.date), 'MMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-400">
                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <Clock size={18} className="text-slate-400" />
                    </div>
                    <span>{booking.timeSlot}</span>
                  </div>
                </div>

                <div className="flex gap-4 relative z-10">
                  {profile?.role === 'provider' && booking.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateStatus(booking.id, 'confirmed')}
                        className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200 dark:shadow-none"
                      >
                        <CheckCircle2 size={18} />
                        Accept
                      </button>
                      <button
                        onClick={() => updateStatus(booking.id, 'cancelled')}
                        className="flex-1 bg-slate-100 dark:bg-slate-800 text-red-600 py-4 rounded-2xl text-xs font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex items-center justify-center gap-2 border border-red-100/50 dark:border-red-900/20"
                      >
                        <XCircle size={18} />
                        Decline
                      </button>
                    </>
                  )}
                  {profile?.role === 'provider' && booking.status === 'confirmed' && (
                    <button
                      onClick={() => updateStatus(booking.id, 'completed')}
                      className="flex-1 bg-green-600 text-white py-4 rounded-2xl text-xs font-bold hover:bg-green-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-green-100 dark:shadow-none"
                    >
                      <CheckCircle2 size={18} />
                      Mark Completed
                    </button>
                  )}
                  {profile?.role === 'customer' && booking.status === 'confirmed' && (
                    <button
                      onClick={() => setReviewBooking(booking)}
                      className="flex-1 bg-brand-600 text-white py-4 rounded-2xl text-xs font-bold hover:bg-brand-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-brand-100 dark:shadow-none"
                    >
                      <Star size={18} />
                      Leave Review
                    </button>
                  )}
                  {profile?.role === 'customer' && booking.status === 'pending' && (
                    <button
                      onClick={() => updateStatus(booking.id, 'cancelled')}
                      className="flex-1 bg-slate-100 dark:bg-slate-800 text-red-600 py-4 rounded-2xl text-xs font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex items-center justify-center gap-2 border border-red-100/50 dark:border-red-900/20"
                    >
                      <XCircle size={18} />
                      Cancel Booking
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const chatId = [booking.customerId, booking.providerId].sort().join('_');
                      window.location.href = `/chat/${chatId}`;
                    }}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white py-4 rounded-2xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2 border border-slate-200/50 dark:border-slate-700/50"
                  >
                    <MessageSquare size={18} />
                    Message
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 space-y-6">
              <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle size={48} className="text-slate-200 dark:text-slate-700" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">No {activeTab} bookings</h3>
                <p className="text-slate-400 dark:text-slate-500 font-medium max-w-xs mx-auto">You don't have any bookings in this category at the moment.</p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-6 z-[100]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 max-w-md w-full space-y-10 shadow-3xl"
          >
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Rate Service</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">How was your experience with {reviewBooking.provider?.name}?</p>
            </div>
            
            <div className="flex justify-center gap-3">
              {[1, 2, 3, 4, 5].map(i => (
                <button 
                  key={i} 
                  onClick={() => setRating(i)}
                  className="transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    size={44}
                    className={`${i <= rating ? 'text-yellow-400 fill-current' : 'text-slate-100 dark:text-slate-800'} transition-colors`}
                  />
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Feedback</label>
              <textarea
                className="w-full p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none resize-none text-lg leading-relaxed dark:text-white"
                rows={4}
                placeholder="Share your thoughts..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setReviewBooking(null)}
                className="flex-1 py-5 rounded-2xl font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                className="flex-1 py-5 rounded-2xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none hover:bg-slate-800 dark:hover:bg-slate-100 transition-all"
              >
                Submit Review
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
