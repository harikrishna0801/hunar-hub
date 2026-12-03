import { useState, useEffect, useRef } from 'react';
import { getMyProducts, createProduct, updateProduct, deleteProduct } from '../../api/products';
import api from '../../api/axios';
import { Plus, Pencil, Trash2, Package, X, ToggleLeft, ToggleRight, Upload, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', description: '', price: '', stock_quantity: '', category_id: '' };

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
    <div className="bg-white w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 sticky top-0 bg-white">
        <h2 className="font-semibold text-stone-800">{title}</h2>
        <button onClick={onClose} className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"><X size={18} /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const ImageManager = ({ productId, onClose }) => {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const fetchImages = async () => {
    const res = await api.get(`/products/${productId}`);
    setImages(res.data.data.images || []);
  };

  useEffect(() => { fetchImages(); }, [productId]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    formData.append('is_primary', images.length === 0 ? 'true' : 'false');
    setUploading(true);
    try {
      await api.post(`/products/${productId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Image uploaded');
      fetchImages();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId) => {
    try {
      await api.delete(`/products/${productId}/images/${imageId}`);
      toast.success('Image removed');
      fetchImages();
    } catch { toast.error('Failed to remove image'); }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      await api.patch(`/products/${productId}/images/${imageId}/primary`);
      toast.success('Primary image set');
      fetchImages();
    } catch { toast.error('Failed to set primary'); }
  };

  return (
    <Modal title="Manage Product Images" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {images.map((img) => (
            <div key={img.id} className="relative group">
              <img src={img.image_url} alt="" className="w-full aspect-square object-cover border border-stone-200"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = ''; e.currentTarget.style.background = 'var(--color-rice, #f2ede6)'; }} />
              {img.is_primary && (
                <span className="absolute top-1 left-1 bg-amber-500 text-white text-xs px-1.5 py-0.5 flex items-center gap-0.5">
                  <Star size={9} fill="currentColor" /> Primary
                </span>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {!img.is_primary && (
                  <button onClick={() => handleSetPrimary(img.id)}
                    className="text-xs bg-amber-500 text-white px-2 py-1 hover:bg-amber-600">
                    Set Primary
                  </button>
                )}
                <button onClick={() => handleDelete(img.id)}
                  className="text-xs bg-rose-500 text-white px-2 py-1 hover:bg-rose-600">
                  Delete
                </button>
              </div>
            </div>
          ))}
          {images.length === 0 && (
            <div className="col-span-3 text-center py-8 text-stone-400 border border-dashed border-stone-300">
              <Package size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No images yet</p>
            </div>
          )}
        </div>

        <input type="file" ref={fileRef} onChange={handleUpload} accept=".jpg,.jpeg,.png,.webp" className="hidden" />
        <button onClick={() => fileRef.current?.click()} disabled={uploading}
          className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-stone-300 text-sm text-stone-600 hover:border-stone-500 hover:text-stone-800 transition-colors disabled:opacity-60">
          <Upload size={15} /> {uploading ? 'Uploading…' : 'Upload Image'}
        </button>
        <p className="text-xs text-stone-400 text-center">JPG, PNG, WebP · Max 5MB</p>
      </div>
    </Modal>
  );
};

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [imageModal, setImageModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchProducts = () =>
    getMyProducts().then((r) => setProducts(r.data.data)).finally(() => setLoading(false));

  useEffect(() => {
    fetchProducts();
    api.get('/categories').then((r) => setCategories(r.data.data));
  }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (p) => {
    setForm({ name: p.name, description: p.description || '', price: p.price, stock_quantity: p.stock_quantity, category_id: p.category_id });
    setModal(p);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), stock_quantity: parseInt(form.stock_quantity) };
      if (modal === 'add') {
        await createProduct(payload);
        toast.success('Product created');
      } else {
        await updateProduct(modal.id, payload);
        toast.success('Product updated');
      }
      setModal(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (p) => {
    try {
      await updateProduct(p.id, { is_available: !p.is_available });
      fetchProducts();
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete'); }
  };

  const productForm = (
    <form onSubmit={handleSave} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-stone-600 mb-1">Category <span className="text-rose-400">*</span></label>
        <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white">
          <option value="">Select category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-stone-600 mb-1">Product Name <span className="text-rose-400">*</span></label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Handmade clay pot"
          className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
      </div>
      <div>
        <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
        <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe your product…"
          className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none bg-white" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Price (₹) <span className="text-rose-400">*</span></label>
          <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="800"
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Stock <span className="text-rose-400">*</span></label>
          <input required type="number" min="0" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
            placeholder="10"
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
        </div>
      </div>
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={() => setModal(null)}
          className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={saving}
          className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
          {saving ? 'Saving…' : modal === 'add' ? 'Add Product' : 'Save Changes'}
        </button>
      </div>
    </form>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">My Products</h1>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors">
          <Plus size={15} /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-stone-100 animate-pulse" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <Package size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium text-stone-600">No products yet</p>
          <p className="text-sm mt-1">List your first handmade product.</p>
          <button onClick={openAdd} className="mt-4 px-5 py-2 bg-stone-800 text-white text-sm hover:bg-stone-700 transition-colors">
            Add Product
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-white border border-stone-200 overflow-hidden">
              <div className="relative w-full aspect-[4/3] bg-stone-100 flex items-center justify-center">
                {p.primary_image ? (
                  <img src={p.primary_image} alt={p.name} className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }} />
                ) : null}
                <div style={{ display: p.primary_image ? 'none' : 'flex' }} className="items-center justify-center w-full h-full absolute inset-0">
                  <Package size={32} className="text-stone-300" />
                </div>
                <button onClick={() => setImageModal(p.id)}
                  className="absolute bottom-2 right-2 flex items-center gap-1 bg-white/90 text-stone-700 text-xs px-2 py-1 border border-stone-300 hover:bg-white transition-colors">
                  <Upload size={11} /> Images
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-stone-800 text-sm truncate">{p.name}</p>
                    <p className="text-xs text-stone-400 mt-0.5">{p.category_name}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 flex-shrink-0 border ${p.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-stone-100 text-stone-500 border-stone-200'}`}>
                    {p.is_available ? 'Active' : 'Off'}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div>
                    <span className="font-bold text-amber-700 text-sm">₹{p.price}</span>
                    <span className="text-xs text-stone-400 ml-2">Stock: {p.stock_quantity}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleToggle(p)} className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors" title="Toggle availability">
                      {p.is_available ? <ToggleRight size={18} className="text-emerald-500" /> : <ToggleLeft size={18} />}
                    </button>
                    <button onClick={() => openEdit(p)} className="p-1.5 text-stone-400 hover:text-blue-500 transition-colors">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 text-stone-400 hover:text-rose-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add New Product' : 'Edit Product'} onClose={() => setModal(null)}>
          {productForm}
        </Modal>
      )}

      {imageModal && (
        <ImageManager productId={imageModal} onClose={() => { setImageModal(null); fetchProducts(); }} />
      )}
    </div>
  );
};

export default MyProducts;
