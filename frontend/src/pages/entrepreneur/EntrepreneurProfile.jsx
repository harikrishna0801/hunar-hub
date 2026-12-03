import { useState, useEffect } from 'react';
import { getMyProfile, updateMyProfile, addSkill, removeSkill } from '../../api/entrepreneurs';
import api from '../../api/axios';
import { Save, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

const EntrepreneurProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [form, setForm] = useState({
    business_name: '', description: '', location: '', city: '', state: '', experience_years: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProfile = () =>
    getMyProfile().then((r) => {
      const p = r.data.data;
      setProfile(p);
      setForm({
        business_name: p.business_name || '',
        description: p.description || '',
        location: p.location || '',
        city: p.city || '',
        state: p.state || '',
        experience_years: p.experience_years || '',
      });
      return p;
    });

  // Skills live on the public entrepreneur record, keyed by the profile's own id.
  const fetchSkills = (epId) =>
    api.get(`/entrepreneurs/${epId}`).then((r) => setMySkills(r.data.data.skills || []));

  useEffect(() => {
    Promise.all([
      fetchProfile(),
      api.get('/categories').then((r) => setCategories(r.data.data)),
    ])
      .then(([p]) => { if (p?.id) fetchSkills(p.id); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      api.get(`/categories/${selectedCategory}/skills`).then((r) => setAllSkills(r.data.data));
    }
  }, [selectedCategory]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMyProfile({ ...form, experience_years: form.experience_years ? parseInt(form.experience_years) : 0 });
      toast.success('Profile updated');
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (skillId) => {
    try {
      await addSkill(skillId);
      toast.success('Skill added');
      if (profile?.id) fetchSkills(profile.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add skill');
    }
  };

  const handleRemoveSkill = async (skillId) => {
    try {
      await removeSkill(skillId);
      toast.success('Skill removed');
      setMySkills(mySkills.filter((s) => s.id !== skillId));
    } catch {
      toast.error('Failed to remove skill');
    }
  };

  const availableSkills = allSkills.filter((s) => !mySkills.find((ms) => ms.id === s.id));

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-stone-800 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-stone-800 mb-2">Edit Profile</h1>
      <p className="text-stone-500 text-sm mb-8">Keep your profile up to date so customers can find you.</p>

      {/* Verification status */}
      <div className={`mb-6 border p-4 text-sm ${profile?.is_verified ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
        {profile?.is_verified
          ? 'Your profile is verified. Customers can find you on the marketplace.'
          : 'Verification pending. Admin will review your profile shortly.'}
      </div>

      {/* Profile form */}
      <form onSubmit={handleSaveProfile} className="bg-white border border-stone-200 p-6 mb-6 space-y-4">
        <h2 className="font-semibold text-stone-800 mb-2">Business Information</h2>
        <div>
          <label htmlFor="profile-business-name" className="block text-sm font-medium text-stone-700 mb-1">Business Name <span className="text-rose-400">*</span></label>
          <input
            id="profile-business-name"
            required value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })}
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500"
          />
        </div>
        <div>
          <label htmlFor="profile-description" className="block text-sm font-medium text-stone-700 mb-1">About your business</label>
          <textarea
            id="profile-description"
            rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe what you offer, your experience, specialties..."
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-city" className="block text-sm font-medium text-stone-700 mb-1">City</label>
            <input id="profile-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Hyderabad"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500" />
          </div>
          <div>
            <label htmlFor="profile-state" className="block text-sm font-medium text-stone-700 mb-1">State</label>
            <input id="profile-state" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="e.g. Telangana"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-location" className="block text-sm font-medium text-stone-700 mb-1">Full Address</label>
            <input id="profile-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Street / Area"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500" />
          </div>
          <div>
            <label htmlFor="profile-experience" className="block text-sm font-medium text-stone-700 mb-1">Years of Experience</label>
            <input id="profile-experience" type="number" min="0" max="50" value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
              placeholder="0"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500" />
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
          <Save size={15} aria-hidden="true" /> {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>

      {/* Skills section */}
      <div className="bg-white border border-stone-200 p-6">
        <h2 className="font-semibold text-stone-800 mb-4">Skills</h2>

        {/* Current skills */}
        {mySkills.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {mySkills.map((s) => (
              <span key={s.id} className="flex items-center gap-1.5 text-xs px-2.5 py-0.5 border bg-amber-50 text-amber-700 border-amber-200">
                {s.name}
                <button onClick={() => handleRemoveSkill(s.id)} aria-label={`Remove ${s.name} skill`} className="hover:text-rose-500 transition-colors">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Add skill */}
        <div>
          <label htmlFor="profile-skill-category" className="block text-sm font-medium text-stone-700 mb-2">Add a Skill</label>
          <div className="flex gap-3">
            <select
              id="profile-skill-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex-1 px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500"
            >
              <option value="">Select category first</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {availableSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {availableSkills.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleAddSkill(s.id)}
                  className="flex items-center gap-1 text-xs px-2.5 py-0.5 border border-stone-300 bg-stone-50 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 text-stone-600 transition-colors"
                >
                  <Plus size={11} aria-hidden="true" /> {s.name}
                </button>
              ))}
            </div>
          )}
          {selectedCategory && availableSkills.length === 0 && allSkills.length > 0 && (
            <p className="text-xs text-stone-400 mt-3">You've added all skills in this category.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default EntrepreneurProfilePage;
