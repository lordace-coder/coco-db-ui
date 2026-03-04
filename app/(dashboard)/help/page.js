'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function HelpPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setSubmitMessage('');

    try {
      // TODO: Implement contact form submission
      setSubmitMessage('Thank you for your message! We\'ll get back to you shortly.');
      setEmail('');
      setMessage('');
    } catch (error) {
      setSubmitMessage('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-100 tracking-tight">Help & Support</h1>
        <p className="text-gray-400 mt-2">We're here to help. Choose your preferred way to get support.</p>
      </div>

      {/* Contact Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Email Support */}
        <a href="mailto:support@cocodb.com" className="bg-gray-900 rounded-xl border border-gray-800 p-6 hover:border-primary/50 hover:bg-gray-800/50 transition-all group">
          <div className="w-12 h-12 bg-primary/15 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-100 mb-1">Email Support</h3>
          <p className="text-gray-400 text-sm mb-3">Get in touch via email</p>
          <p className="text-primary font-medium">support@cocodb.com</p>
        </a>

        {/* Live Chat */}
        <button className="bg-gray-900 rounded-xl border border-gray-800 p-6 hover:border-primary/50 hover:bg-gray-800/50 transition-all group text-left">
          <div className="w-12 h-12 bg-primary/15 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-100 mb-1">Live Chat</h3>
          <p className="text-gray-400 text-sm mb-3">Chat with our team in real-time</p>
          <p className="text-primary font-medium">Available 24/7</p>
        </button>

        {/* Documentation */}
        <a href="https://docs.cocodb.com" target="_blank" rel="noopener noreferrer" className="bg-gray-900 rounded-xl border border-gray-800 p-6 hover:border-primary/50 hover:bg-gray-800/50 transition-all group">
          <div className="w-12 h-12 bg-primary/15 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C6.5 6.253 2 10.998 2 17s4.5 10.747 10 10.747c5.5 0 10-4.998 10-10.747 0-5.002-4.5-10.747-10-10.747z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-100 mb-1">Documentation</h3>
          <p className="text-gray-400 text-sm mb-3">Browse guides and tutorials</p>
          <p className="text-primary font-medium">docs.cocodb.com →</p>
        </a>

        {/* Discord Community */}
        <a href="https://discord.gg/cocodb" target="_blank" rel="noopener noreferrer" className="bg-gray-900 rounded-xl border border-gray-800 p-6 hover:border-primary/50 hover:bg-gray-800/50 transition-all group">
          <div className="w-12 h-12 bg-primary/15 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 6a3 3 0 11-6 0 3 3 0 016 0zM6 20h12a6 6 0 00-6-6 6 6 0 00-6 6z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-100 mb-1">Community</h3>
          <p className="text-gray-400 text-sm mb-3">Join our Discord community</p>
          <p className="text-primary font-medium">discord.gg/cocodb →</p>
        </a>
      </div>

      {/* Contact Form */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-100 mb-2">Send us a Message</h2>
          <p className="text-gray-400">Have a question or feedback? Fill out the form below and we'll get back to you as soon as possible.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg border border-gray-800 bg-gray-800 text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-600"
              placeholder="your@email.com"
            />
          </div>

          {/* Message Field */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={6}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-800 bg-gray-800 text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-600 resize-none"
              placeholder="Tell us how we can help..."
            />
          </div>

          {/* Message */}
          {submitMessage && (
            <div className={`p-3 rounded-lg text-sm font-medium ${
              submitMessage.includes('Thank you')
                ? 'bg-gray-800 text-gray-300 border border-gray-700'
                : 'bg-gray-800 text-gray-300 border border-gray-700'
            }`}>
              {submitMessage}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Sending...
              </span>
            ) : (
              'Send Message'
            )}
          </button>
        </form>
      </div>

      {/* FAQ Section */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-8">
        <h2 className="text-2xl font-semibold text-gray-100 mb-6">Frequently Asked Questions</h2>

        <div className="space-y-4">
          {[
            { q: "How do I create a new database?", a: "Go to the Databases page and click 'New Database'. Fill in the details and select your plan." },
            { q: "Can I upgrade my plan anytime?", a: "Yes! You can upgrade your plan at any time from the Billing page. Changes take effect immediately." },
            { q: "Is my data secure?", a: "Absolutely. We use enterprise-grade encryption and follow industry best practices for data security." },
            { q: "What's the uptime guarantee?", a: "We guarantee 99.9% uptime for all databases. Check our status page for real-time monitoring." },
          ].map((faq, idx) => (
            <div key={idx} className="border border-gray-800 rounded-lg p-4 hover:bg-gray-800/50 transition-colors">
              <h3 className="font-medium text-gray-100 mb-2">{faq.q}</h3>
              <p className="text-gray-400 text-sm">{faq.a}</p>
            </div>
          ))}
        </div>

        <p className="text-gray-500 text-sm mt-6 text-center">
          Can't find what you're looking for? {' '}
          <a href="mailto:support@cocodb.com" className="text-primary hover:text-primary/80">
            Contact our support team
          </a>
        </p>
      </div>
    </div>
  );
}
