import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { collection, query, where, onSnapshot, orderBy, addDoc, doc, getDoc, limit, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Message, UserProfile } from '../types';
import { Send, User as UserIcon, ShieldCheck, MessageCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Skeleton } from '../components/ui/Skeleton';

const Chat: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id || !user) return;

    // Get other user info
    const participants = id.split('_');
    const otherUserId = participants.find(p => p !== user.uid);
    if (otherUserId) {
      getDoc(doc(db, 'users', otherUserId)).then(docSnap => {
        if (docSnap.exists()) setOtherUser(docSnap.data() as UserProfile);
      });
    }

    // Listen for messages
    const q = query(
      collection(db, 'chats', id, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, (error) => {
      toast.error('Failed to load messages');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id, user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !id || !user) return;

    const text = inputText;
    setInputText('');

    try {
      // Ensure chat document exists
      await setDoc(doc(db, 'chats', id), {
        id,
        participants: id.split('_'),
        lastMessage: text,
        lastMessageAt: new Date().toISOString()
      }, { merge: true });

      await addDoc(collection(db, 'chats', id, 'messages'), {
        chatId: id,
        senderId: user.uid,
        text,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      toast.error('Failed to send message');
      console.error("Error sending message:", error);
    }
  };

  if (loading && !otherUser) {
    return (
      <div className="flex flex-col h-[calc(100vh-12rem)] bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b dark:border-slate-800 flex items-center gap-5 bg-slate-50/50 dark:bg-slate-900/50">
          <Skeleton className="w-14 h-14 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <div className="flex-grow p-8 space-y-8">
          <Skeleton className="h-16 w-1/2 rounded-2xl" />
          <div className="flex justify-end">
            <Skeleton className="h-16 w-1/2 rounded-2xl" />
          </div>
          <Skeleton className="h-16 w-1/3 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!otherUser) return <div className="text-center py-20 dark:text-white">User not found.</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
      {/* Chat Header */}
      <div className="p-6 border-b dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-5">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-400 to-brand-600 rounded-2xl blur opacity-25" />
            <img
              src={otherUser.photoUrl || `https://picsum.photos/seed/${otherUser.uid}/100/100`}
              alt={otherUser.name}
              className="relative w-14 h-14 rounded-2xl object-cover shadow-md"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{otherUser.name}</h3>
              <ShieldCheck className="text-brand-500" size={20} />
            </div>
            <p className="text-xs text-brand-600 font-bold uppercase tracking-widest">{otherUser.category || 'Customer'}</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Response Time</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">~15 mins</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-grow overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/30 dark:bg-slate-900/10">
        {messages.length > 0 ? (
          messages.map((msg, idx) => {
            const isMe = msg.senderId === user?.uid;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, x: isMe ? 20 : -20 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[75%] space-y-2 ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className={`px-6 py-4 rounded-[1.5rem] text-base leading-relaxed shadow-sm ${
                    isMe 
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-tr-none shadow-xl shadow-slate-200 dark:shadow-none' 
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-tl-none border border-slate-100 dark:border-slate-700'
                  }`}>
                    {msg.text}
                  </div>
                  <p className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 ${isMe ? 'text-right' : 'text-left'}`}>
                    {format(new Date(msg.createdAt), 'h:mm a')}
                  </p>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-xl border border-slate-50 dark:border-slate-800">
              <MessageCircle size={40} className="text-slate-200 dark:text-slate-700" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">No messages yet</h3>
              <p className="text-slate-400 dark:text-slate-500 font-medium max-w-xs">Start a conversation with {otherUser.name} to discuss your service needs.</p>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-6 border-t dark:border-slate-800 bg-white dark:bg-slate-950 flex gap-4">
        <div className="flex-grow relative group">
          <input
            type="text"
            placeholder="Type your message..."
            className="w-full pl-6 pr-14 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-transparent focus:border-brand-100 dark:focus:border-brand-900 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-50 dark:focus:ring-brand-900/20 transition-all outline-none text-slate-900 dark:text-white"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-5 rounded-2xl shadow-xl shadow-slate-200 dark:shadow-none hover:bg-slate-800 dark:hover:bg-slate-100 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:shadow-none"
        >
          <Send size={24} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
