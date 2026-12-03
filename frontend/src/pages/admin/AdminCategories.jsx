import { useState, useEffect } from 'react';
import { getCategories, createCategory } from '../../api/admin';
import api from '../../api/axios';
import { Plus, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Modal = ({ onClose, children }) => {
  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
        className="bg-white w-full max-w-md border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h2 id="category-modal-title" className="font-semibold text-stone-800">Add Category</h2>
          <button onClick={onClose} aria-label="Close" className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [skillsMap, setSkillsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expandedCat, setExpandedCat] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [skillForm, setSkillForm] = useState({ name: '', description: '', category_id: '' });
  const [saving, setSaving] = useState(false);
  const [addingSkill, setAddingSkill] = useState(false);
  const [showSkillForm, setShowSkillForm] = useState(null);

  const fetchCategories = () =>
    getCategories().then((r) => setCategories(r.data.data)).finally(() => setLoading(false));

  useEffect(() => { fetchCategories(); }, []);

  const loadSkills = async (catId) => {
    if (skillsMap[catId]) return;
    try {
      const res = await api.get(`/categories/${catId}/skills`);
      setSkillsMap((prev) => ({ ...prev, [catId]: res.data.data }));
    } catch {}
  };

  const handleToggleExpand = (catId) => {
    if (expandedCat === catId) {
      setExpandedCat(null);
    } else {
      setExpandedCat(catId);
      loadSkills(catId);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createCategory(form);
      toast.success('Category created');
      setShowModal(false);
      setForm({ name: '', slug: '', description: '' });
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (e, catId) => {
    e.preventDefault();
    setAddingSkill(true);
    try {
      await api.post('/admin/skills', { ...skillForm, category_id: catId });
      toast.success('Skill added');
      setShowSkillForm(null);
      setSkillForm({ name: '', description: '', category_id: '' });
      // Refresh skills for this category
      const res = await api.get(`/categories/${catId}/skills`);
      setSkillsMap((prev) => ({ ...prev, [catId]: res.data.data }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add skill');
    } finally {
      setAddingSkill(false);
    }
  };

  // Auto-generate slug from name
  const handleNameChange = (name) => {
    setForm({ ...form, name, slug: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Categories & Skills</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors"
        >
          <Plus size={15} aria-hidden="true" /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-stone-100 animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white border border-stone-200">
              <button
                onClick={() => handleToggleExpand(cat.id)}
                aria-expanded={expandedCat === cat.id}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-stone-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-50 flex items-center justify-center text-amber-700 flex-shrink-0">
                    <Tag size={16} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-stone-800 text-sm">{cat.name}</p>
                    {cat.description && <p className="text-xs text-stone-400 mt-0.5">{cat.description}</p>}
                  </div>
                </div>
                <span className="text-xs text-stone-400 font-mono bg-stone-100 px-2 py-1">{cat.slug}</span>
              </button>

              {expandedCat === cat.id && (
                <div className="border-t border-stone-100 px-5 pb-5 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">Skills</p>
                    <button
                      onClick={() => setShowSkillForm(showSkillForm === cat.id ? null : cat.id)}
                      aria-expanded={showSkillForm === cat.id}
                      className="flex items-center gap-1 text-xs text-amber-700 hover:underline"
                    >
                      <Plus size={12} aria-hidden="true" /> Add Skill
                    </button>
                  </div>

                  {showSkillForm === cat.id && (
                    <form onSubmit={(e) => handleAddSkill(e, cat.id)} className="flex gap-2 mb-4">
                      <label htmlFor={`skill-name-${cat.id}`} className="sr-only">Skill name</label>
                      <input
                        id={`skill-name-${cat.id}`}
                        required
                        value={skillForm.name}
                        onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                        placeholder="Skill name e.g. Embroidery"
                        className="flex-1 px-3 py-2 border border-stone-300 text-sm focus:outline-none focus:border-stone-500"
                      />
                      <button type="submit" disabled={addingSkill}
                        className="px-4 py-2 bg-stone-800 text-white text-sm hover:bg-stone-700 transition-colors disabled:opacity-60">
                        {addingSkill ? '…' : 'Add'}
                      </button>
                    </form>
                  )}

                  {skillsMap[cat.id] ? (
                    skillsMap[cat.id].length === 0 ? (
                      <p className="text-xs text-stone-400">No skills yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {skillsMap[cat.id].map((s) => (
                          <span key={s.id} className="text-xs px-2.5 py-0.5 border bg-amber-50 text-amber-700 border-amber-200">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    )
                  ) : (
                    <p className="text-xs text-stone-400">Loading…</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div>
              <label htmlFor="cat-name" className="block text-sm font-medium text-stone-700 mb-1">Name <span className="text-rose-400">*</span></label>
              <input
                id="cat-name"
                required value={form.name} onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Weaver"
                className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500"
              />
            </div>
            <div>
              <label htmlFor="cat-slug" className="block text-sm font-medium text-stone-700 mb-1">Slug <span className="text-rose-400">*</span></label>
              <input
                id="cat-slug"
                required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="weaver"
                className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 font-mono"
              />
              <p className="text-xs text-stone-400 mt-1">URL-friendly identifier, auto-generated from name.</p>
            </div>
            <div>
              <label htmlFor="cat-description" className="block text-sm font-medium text-stone-700 mb-1">Description</label>
              <textarea id="cat-description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of this category"
                className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none" />
            </div>
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
                {saving ? 'Creating…' : 'Create Category'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminCategories;
