'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(user?.user_metadata?.display_name || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      // TODO: Implement profile update via Cocobase
      // await cocobase.auth.updateUser({ data: { display_name: displayName } });
      setMessage('Profile updated successfully');
    } catch (error) {
      setMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="pb-6 border-b border-gray-800">
        <h1 className="text-3xl font-bold text-gray-100 tracking-tight">Settings</h1>
        <p className="text-gray-400 mt-2">Manage your account, security, and preferences</p>
      </div>

      {/* Profile Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/15 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-100">Profile Information</h2>
            <p className="text-sm text-gray-400">Update your basic account information</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mt-4">
          <form onSubmit={handleSave} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 rounded-lg border border-gray-800 bg-gray-800 text-gray-400 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1.5">Email cannot be changed</p>
            </div>

            {/* Display Name Field */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-800 bg-gray-800 text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-600"
                placeholder="Your name"
              />
              <p className="text-xs text-gray-500 mt-1.5">This is how you appear to other users</p>
            </div>

            {/* Message */}
            {message && (
              <div className={`p-3 rounded-lg text-sm font-medium ${
                message.includes('success')
                  ? 'bg-gray-800 text-gray-300 border border-gray-700'
                  : 'bg-gray-800 text-gray-300 border border-gray-700'
              }`}>
                {message}
              </div>
            )}

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        </div>
      </section>

      {/* Account Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-100">Account Details</h2>
            <p className="text-sm text-gray-400">View your account information</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mt-4 space-y-4">
          {/* User ID */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <div>
              <p className="text-sm text-gray-400 uppercase tracking-wider">User ID</p>
              <p className="text-gray-100 font-mono text-sm mt-1 break-all">{user?.id}</p>
            </div>
          </div>

          {/* Current Plan */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <div>
              <p className="text-sm text-gray-400 uppercase tracking-wider">Current Plan</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-800 text-gray-300">
                  {user?.user_metadata?.tier || 'Free'} Plan
                </span>
              </div>
            </div>
            <a href="/billing" className="text-sm text-primary hover:text-primary/80 font-medium transition-colors">
              Manage Plan →
            </a>
          </div>

          {/* Member Since */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 uppercase tracking-wider">Member Since</p>
              <p className="text-gray-100 mt-1">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 'Unknown'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-100">Security</h2>
            <p className="text-sm text-gray-400">Protect your account with security options</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mt-4 space-y-3">
          {/* Change Password */}
          <div className="flex items-center justify-between p-4 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-800/50">
            <div className="flex-1">
              <p className="font-medium text-gray-100">Password</p>
              <p className="text-sm text-gray-400 mt-0.5">Change your account password</p>
            </div>
            <button className="px-4 py-2 text-sm font-medium text-gray-300 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors flex-shrink-0 ml-4">
              Change
            </button>
          </div>

          {/* Two-Factor Authentication */}
          <div className="flex items-center justify-between p-4 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-800/50">
            <div className="flex-1">
              <p className="font-medium text-gray-100">Two-Factor Authentication</p>
              <p className="text-sm text-gray-400 mt-0.5">Add an extra layer of security to your account</p>
            </div>
            <button className="px-4 py-2 text-sm font-medium text-gray-300 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors flex-shrink-0 ml-4">
              Enable
            </button>
          </div>
        </div>
      </section>

      {/* Support & Help Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/15 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-100">Support & Help</h2>
            <p className="text-sm text-gray-400">Get help or contact our support team</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mt-4 space-y-3">
          {/* Email Support */}
          <a href="mailto:support@cocodb.com" className="flex items-center justify-between p-4 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-800/50 group">
            <div className="flex-1">
              <p className="font-medium text-gray-100 group-hover:text-primary transition-colors">Email Support</p>
              <p className="text-sm text-gray-400 mt-0.5">support@cocodb.com</p>
            </div>
            <svg className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors flex-shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>

          {/* Chat Support */}
          <button className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-800/50 group">
            <div className="flex-1 text-left">
              <p className="font-medium text-gray-100 group-hover:text-primary transition-colors">Live Chat</p>
              <p className="text-sm text-gray-400 mt-0.5">Chat with our team in real-time</p>
            </div>
            <svg className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors flex-shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Documentation */}
          <a href="https://docs.cocodb.com" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-800/50 group">
            <div className="flex-1">
              <p className="font-medium text-gray-100 group-hover:text-primary transition-colors">Documentation</p>
              <p className="text-sm text-gray-400 mt-0.5">Browse our help center and guides</p>
            </div>
            <svg className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors flex-shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>

          {/* Discord Community */}
          <a href="https://discord.gg/cocodb" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-800/50 group">
            <div className="flex-1">
              <p className="font-medium text-gray-100 group-hover:text-primary transition-colors">Join Community</p>
              <p className="text-sm text-gray-400 mt-0.5">Connect with other users on Discord</p>
            </div>
            <svg className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors flex-shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4v2m0 4v2M7.08 6.47a9 9 0 1 1 9.84 0" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-100">Danger Zone</h2>
            <p className="text-sm text-gray-400">Irreversible actions</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mt-4">
          <div className="flex items-center justify-between p-4 bg-gray-800/30 border border-gray-800 rounded-lg hover:bg-gray-800/50 transition-colors">
            <div className="flex-1">
              <p className="font-medium text-gray-100">Delete Account</p>
              <p className="text-sm text-gray-400 mt-0.5">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
            </div>
            <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium rounded-lg transition-colors flex-shrink-0 ml-4 whitespace-nowrap">
              Delete
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
