import { useState, useEffect } from 'react';
import { getMyServices, createService, updateService, deleteService } from '../../api/services';
import api from '../../api/axios';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '', description: '', price: '', estimated_time: '', estimated_time_unit: 'days', category_id: '',
};

const Modal = ({ title, onClose, children }) => {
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
        aria-labelledby="service-modal-title"
        className="bg-white w-full max-w-lg border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h2 id="service-modal-title" className="font-semibold text-stone-800">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const MyServices = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | { id, ...service }
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchServices = () =>
    getMyServices().then((r) => setServices(r.data.data)).finally(() => setLoading(false));

  useEffect(() => {
    fetchServices();
    api.get('/categories').then((r) => setCategories(r.data.data));
  }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (svc) => {
    setForm({
      name: svc.name, description: svc.description || '',
      price: svc.price, estimated_time: svc.estimated_time,
      estimated_time_unit: svc.estimated_time_unit, category_id: svc.category_id,
    });
    setModal(svc);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'add') {
        await createService({ ...form, price: parseFloat(form.price), estimated_time: parseInt(form.estimated_time) });
        toast.success('Service created');
      } else {
        await updateService(modal.id, { ...form, price: parseFloat(form.price), estimated_time: parseInt(form.estimated_time) });
        toast.success('Service updated');
      }
      setModal(null);
      fetchServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (svc) => {
    try {
      await updateService(svc.id, { is_available: !svc.is_available });
      toast.success(svc.is_available ? 'Service marked unavailable' : 'Service marked available');
      fetchServices();
    } catch {
      toast.error('Failed to update availability');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return;
    try {
      await deleteService(id);
      toast.success('Service deleted');
      fetchServices();
    } catch {
      toast.error('Failed to delete service');
    }
  };

  const serviceForm = (
    <form onSubmit={handleSave} className="space-y-4">
      <div>
        <label htmlFor="svc-category" className="block text-xs font-medium text-stone-600 mb-1">Category <span className="text-rose-400">*</span></label>
        <select id="svc-category" required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white">
          <option value="">Select category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="svc-name" className="block text-xs font-medium text-stone-600 mb-1">Service Name <span className="text-rose-400">*</span></label>
        <input id="svc-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Custom blouse stitching"
          className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
      </div>
      <div>
        <label htmlFor="svc-description" className="block text-xs font-medium text-stone-600 mb-1">Description</label>
        <textarea id="svc-description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="What does this service include?"
          className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none bg-white" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor="svc-price" className="block text-xs font-medium text-stone-600 mb-1">Price (₹) <span className="text-rose-400">*</span></label>
          <input id="svc-price" required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="500"
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
        </div>
        <div>
          <label htmlFor="svc-time" className="block text-xs font-medium text-stone-600 mb-1">Est. Time <span className="text-rose-400">*</span></label>
          <input id="svc-time" required type="number" min="1" value={form.estimated_time} onChange={(e) => setForm({ ...form, estimated_time: e.target.value })}
            placeholder="3"
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
        </div>
        <div>
          <label htmlFor="svc-time-unit" className="block text-xs font-medium text-stone-600 mb-1">Unit</label>
          <select id="svc-time-unit" value={form.estimated_time_unit} onChange={(e) => setForm({ ...form, estimated_time_unit: e.target.value })}
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white">
            <option value="hours">Hours</option>
            <option value="days">Days</option>
          </select>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={() => setModal(null)}
          className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={saving}
          className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
          {saving ? 'Saving…' : modal === 'add' ? 'Add Service' : 'Save Changes'}
        </button>
      </div>
    </form>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">My Services</h1>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors">
          <Plus size={15} aria-hidden="true" /> Add Service
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-stone-100 animate-pulse" />)}
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <p className="mb-4">No services yet. Add your first service to start receiving requests.</p>
          <button onClick={openAdd}
            className="px-5 py-2 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors">
            Add Service
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {services.map((svc) => (
            <div key={svc.id} className="bg-white border border-stone-200 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-stone-800 text-sm">{svc.name}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{svc.category_name}</p>
                  {svc.description && <p className="text-xs text-stone-500 mt-2 line-clamp-2">{svc.description}</p>}
                </div>
                <span className={`text-xs px-2.5 py-0.5 border capitalize flex-shrink-0 ${svc.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-stone-100 text-stone-500 border-stone-200'}`}>
                  {svc.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm">
                  <span className="font-bold text-amber-700">₹{svc.price}</span>
                  <span className="text-stone-400 ml-2 text-xs">{svc.estimated_time} {svc.estimated_time_unit}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleToggle(svc)}
                    aria-label={svc.is_available ? `Mark ${svc.name} unavailable` : `Mark ${svc.name} available`}
                    className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors">
                    {svc.is_available ? <ToggleRight size={18} className="text-emerald-500" /> : <ToggleLeft size={18} />}
                  </button>
                  <button onClick={() => openEdit(svc)} aria-label={`Edit ${svc.name}`} className="p-1.5 text-stone-400 hover:text-blue-500 transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(svc.id)} aria-label={`Delete ${svc.name}`} className="p-1.5 text-stone-400 hover:text-rose-500 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add New Service' : 'Edit Service'} onClose={() => setModal(null)}>
          {serviceForm}
        </Modal>
      )}
    </div>
  );
};

export default MyServices;
