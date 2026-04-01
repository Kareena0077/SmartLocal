import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, FileText, Mail, Bell } from 'lucide-react';

const PrivacyPolicy: React.FC = () => {
  const sections = [
    {
      title: 'Information We Collect',
      description: 'We collect information you provide directly to us, such as your name, email address, phone number, and profile information when you create an account or book a service.',
      icon: FileText,
      color: 'text-brand-500',
      bg: 'bg-brand-50 dark:bg-brand-900/20',
    },
    {
      title: 'How We Use Your Information',
      description: 'We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you about your bookings and updates.',
      icon: Eye,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    },
    {
      title: 'Information Sharing',
      description: 'We do not share your personal information with third parties except as necessary to provide our services, comply with the law, or protect our rights.',
      icon: Lock,
      color: 'text-rose-500',
      bg: 'bg-rose-50 dark:bg-rose-900/20',
    },
    {
      title: 'Data Security',
      description: 'We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction.',
      icon: Shield,
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-16 pb-24">
      {/* Header */}
      <section className="text-center space-y-6 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-20 h-20 bg-brand-500/10 rounded-3xl flex items-center justify-center mx-auto text-brand-500 border border-brand-500/20"
        >
          <Shield size={40} />
        </motion.div>
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">Privacy Policy</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Last updated: April 1, 2026</p>
        </div>
      </section>

      {/* Introduction */}
      <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-12 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Introduction</h2>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
          At SmartLocal, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services. Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the site.
        </p>
      </section>

      {/* Policy Sections */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {sections.map((section, index) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 hover:border-brand-200 dark:hover:border-brand-800 transition-all"
          >
            <div className={`w-14 h-14 ${section.bg} ${section.color} rounded-2xl flex items-center justify-center`}>
              <section.icon size={28} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{section.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{section.description}</p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Detailed Content */}
      <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-12 border border-slate-100 dark:border-slate-800 shadow-sm space-y-12">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Lock size={24} className="text-brand-500" />
            Cookies and Tracking Technologies
          </h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            We use cookies and similar tracking technologies to track the activity on our service and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our service.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Shield size={24} className="text-brand-500" />
            Your Data Rights
          </h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            Depending on your location, you may have certain rights regarding your personal data, including:
          </p>
          <ul className="list-disc list-inside text-slate-500 dark:text-slate-400 space-y-2 ml-4">
            <li>The right to access, update or delete the information we have on you.</li>
            <li>The right of rectification if that information is inaccurate or incomplete.</li>
            <li>The right to object to our processing of your personal data.</li>
            <li>The right of restriction to request that we restrict the processing of your personal information.</li>
            <li>The right to data portability.</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Bell size={24} className="text-brand-500" />
            Changes to This Policy
          </h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date at the top of this policy. You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Mail size={24} className="text-brand-500" />
            Contact Us
          </h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            If you have any questions or suggestions about our Privacy Policy, do not hesitate to contact us at:
          </p>
          <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
            <p className="text-slate-900 dark:text-white font-bold">SmartLocal Privacy Team</p>
            <p className="text-slate-500 dark:text-slate-400">Email: privacy@smartlocal.com</p>
            <p className="text-slate-500 dark:text-slate-400">Address: 123 Local Street, Service City, SC 12345</p>
            <p className="text-slate-500 dark:text-slate-400">Phone: +1 (555) 123-4567</p>
          </div>
        </div>
      </section>

      {/* Footer Note */}
      <section className="text-center py-8">
        <p className="text-slate-400 text-sm font-medium">
          By using our services, you agree to the collection and use of information in accordance with this policy.
        </p>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
