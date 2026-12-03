import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Save, Lock, User } from 'lucide-react';

const Settings = () => {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) setProfile({ name: user.name || '', phone: user.phone || '' });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/users/me', { name: profile.name, phone: profile.phone });
      // Update auth context with new name
      const token = localStorage.getItem('token');
      login({ ...user, name: res.data.data.name, phone: res.data.data.phone }, token);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwords.new_password.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/users/me/password', {
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      setPasswords({ current_password: '', new_password: '', confirm: '' });
      toast.success('Password changed successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-stone-800 mb-1">Account Settings</h1>
      <p className="text-stone-500 text-sm mb-8">Manage your profile information and security settings.</p>

      {/* Profile */}
      <section className="bg-white border border-stone-200 p-6 mb-5">
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-stone-500" />
          <h2 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">Profile Information</h2>
        </div>

        {/* Avatar initial */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-2xl">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-stone-800">{user?.name}</p>
            <p className="text-sm text-stone-400">{user?.email}</p>
            <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded capitalize mt-1 inline-block">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">Email <span className="text-stone-400">(cannot be changed)</span></label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3 py-2.5 border border-stone-200 text-sm bg-stone-50 text-stone-400 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+91 XXXXX XXXXX"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="flex items-center gap-2 px-5 py-2.5 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-60"
          >
            <Save size={14} /> {savingProfile ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </section>

      {/* Password */}
      <section className="bg-white border border-stone-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={16} className="text-stone-500" />
          <h2 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">Current Password</label>
            <input
              type="password"
              required
              value={passwords.current_password}
              onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.new_password}
              onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
              placeholder="Min. 6 characters"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">Confirm New Password</label>
            <input
              type="password"
              required
              value={passwords.confirm}
              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
              placeholder="Repeat new password"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="flex items-center gap-2 px-5 py-2.5 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-60"
          >
            <Lock size={14} /> {savingPw ? 'Saving…' : 'Change Password'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Settings;
