import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  CakeSlice,
  Tag,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

const INITIAL_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '0',
  isAvailable: true,
};

export function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingProduct, setEditingProduct] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [replaceImages, setReplaceImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (selectedCategory !== 'all') params.category = selectedCategory;
      const { data } = await apiClient.get('/products/admin/all', { params });
      setProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const resetForm = () => {
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setForm(INITIAL_FORM);
    setEditingProduct(null);
    setSelectedFiles([]);
    setPreviewUrls([]);
    setReplaceImages(false);
    setFormError('');
    setFormOpen(false);
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (product) => {
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
      isAvailable: product.isAvailable,
    });
    setSelectedFiles([]);
    setPreviewUrls([]);
    setReplaceImages(false);
    setFormError('');
    setFormOpen(true);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setSelectedFiles(files);
    setPreviewUrls(files.map((file) => URL.createObjectURL(file)));
  };

  const validateForm = () => {
    if (form.name.trim().length < 2) return 'Product name must be at least 2 characters.';
    if (!form.description.trim()) return 'Product description is required.';
    if (!form.category.trim()) return 'Product category is required.';
    const priceNum = Number(form.price);
    if (form.price === '' || !Number.isFinite(priceNum) || priceNum < 0) {
      return 'Price must be a non-negative number.';
    }
    const stockNum = Number(form.stock);
    if (form.stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      return 'Stock must be a non-negative whole number.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category.trim().toLowerCase(),
        stock: Number(form.stock),
        isAvailable: Boolean(form.isAvailable),
      };

      let savedProduct;
      if (editingProduct) {
        const { data } = await apiClient.put(`/products/${editingProduct._id}`, payload);
        savedProduct = data.product;
      } else {
        const { data } = await apiClient.post('/products', payload);
        savedProduct = data.product;
      }

      if (selectedFiles.length > 0) {
        const formData = new FormData();
        selectedFiles.forEach((file) => formData.append('images', file));
        const uploadUrl = replaceImages
          ? `/products/${savedProduct._id}/images?replace=true`
          : `/products/${savedProduct._id}/images`;
        await apiClient.post(uploadUrl, formData);
      }

      setStatusMessage(
        editingProduct ? 'Product updated successfully.' : 'Product created successfully.'
      );
      resetForm();
      await fetchProducts();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteImage = async (productId, publicId) => {
    setFormError('');
    try {
      const { data } = await apiClient.delete(`/products/${productId}/images`, {
        data: { publicId },
      });
      setEditingProduct(data.product);
      await fetchProducts();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This will also remove its images from Cloudinary.`
    );
    if (!confirmed) return;

    setStatusMessage('');
    try {
      await apiClient.delete(`/products/${product._id}`);
      if (editingProduct?._id === product._id) resetForm();
      setStatusMessage(`Deleted "${product.name}".`);
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AdminLayout
      title="Products & Categories"
      subtitle="Create, update, upload Cloudinary imagery, and manage cake categories."
      actions={
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </Button>
      }
    >
      {statusMessage && (
        <div
          role="status"
          className="mb-6 border border-sky-700/25 bg-sky-50 px-4 py-3 text-sm text-sky-900"
        >
          {statusMessage}
        </div>
      )}

      {/* Category Filter Bar (real categories from MongoDB) */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
          <Tag className="h-3.5 w-3.5" />
          <span>Categories:</span>
        </span>
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
            selectedCategory === 'all'
              ? 'border-sky-900 bg-sky-900 text-cloud-50'
              : 'border-sky-900/15 bg-white/75 text-sky-900/75 hover:text-sky-900'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
              selectedCategory === cat
                ? 'border-sky-900 bg-sky-900 text-cloud-50'
                : 'border-sky-900/15 bg-white/75 text-sky-900/75 hover:text-sky-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Create / Edit Form */}
      {formOpen && (
        <div className="liquid-glass mb-8 p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-sky-900/10 pb-4">
            <h2 className="font-display text-2xl font-medium text-sky-900">
              {editingProduct ? `Edit "${editingProduct.name}"` : 'New Bakery Product'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="rounded-full p-2 text-sky-900/60 hover:bg-sky-100/70 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 border border-blush-400/40 bg-blush-100/85 px-4 py-3 text-sm text-sky-900"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                  placeholder="Cloudberry Chiffon Cake"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80">
                  Category
                </label>
                <input
                  type="text"
                  list="skycakes-categories"
                  required
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                  placeholder="signature, seasonal, celebration..."
                />
                <datalist id="skycakes-categories">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80">
                  Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                  className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-sky-900 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
                className="accent-sky-700"
              />
              <span>Available in public storefront</span>
            </label>

            {/* Existing Cloudinary Images (when editing) */}
            {editingProduct?.images?.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80">
                  Current Images
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3">
                  {editingProduct.images.map((img) => (
                    <div
                      key={img.publicId || img.url}
                      className="relative h-20 w-24 border border-sky-900/15 bg-white"
                    >
                      <img
                        src={img.url}
                        alt={editingProduct.name}
                        className="h-full w-full object-cover"
                      />
                      {img.publicId && (
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(editingProduct._id, img.publicId)}
                          aria-label="Remove image"
                          className="absolute -top-2 -right-2 rounded-full bg-sky-900 p-1 text-cloud-50 shadow cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload New Images */}
            <div className="border border-dashed border-sky-900/20 bg-white/60 p-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-sky-900">
                <Upload className="h-4 w-4 text-sky-700" />
                <span>Upload Product Images (JPEG, PNG, WebP — max 5 images, 5 MB each)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {editingProduct && selectedFiles.length > 0 && (
                <label className="mt-3 inline-flex items-center gap-2 text-xs text-sky-900/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={replaceImages}
                    onChange={(e) => setReplaceImages(e.target.checked)}
                    className="accent-sky-700"
                  />
                  <span>Replace existing images instead of appending</span>
                </label>
              )}

              {previewUrls.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {previewUrls.map((url, idx) => (
                    <img
                      key={url}
                      src={url}
                      alt={`Upload preview ${idx + 1}`}
                      className="h-16 w-20 border border-sky-900/15 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingProduct
                    ? 'Save Changes'
                    : 'Create Product'}
              </Button>
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Product Grid */}
      {error ? (
        <div className="liquid-glass p-8 text-center">
          <p className="text-sm text-sky-900">{error}</p>
          <Button onClick={fetchProducts} variant="secondary" className="mt-4">
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse border border-sky-900/10 bg-white/60" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="liquid-glass px-6 py-16 text-center">
          <CakeSlice className="mx-auto h-10 w-10 text-sky-900/35" strokeWidth={1.3} />
          <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
            No products in the kitchen yet
          </h2>
          <p className="mt-2 text-sm text-sky-900/65">
            Use &ldquo;Add Product&rdquo; to publish your first SkyCakes creation.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article
              key={product._id}
              className="group liquid-glass flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-sky-50">
                  {product.images?.[0]?.url ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      className="flavour-spin-hover h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sky-900/25">
                      <CakeSlice className="h-10 w-10" strokeWidth={1.25} />
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
                      {product.category}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        product.isAvailable
                          ? 'border-sky-300 bg-sky-50 text-sky-800'
                          : 'border-blush-300 bg-blush-100 text-blush-400'
                      }`}
                    >
                      {product.isAvailable ? 'Available' : 'Hidden'}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-medium text-sky-900">
                    {product.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-sky-900/70">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-sky-900/10 px-5 py-3.5">
                <div>
                  <span className="font-semibold text-sky-900">
                    ${Number(product.price).toFixed(2)}
                  </span>
                  <span className="ml-2 text-xs text-sky-900/60">
                    ({product.stock} in stock)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Edit ${product.name}`}
                    onClick={() => openEdit(product)}
                    className="rounded-full p-2 text-sky-900/75 hover:bg-sky-100/80 hover:text-sky-900 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${product.name}`}
                    onClick={() => handleDeleteProduct(product)}
                    className="rounded-full p-2 text-sky-900/60 hover:bg-blush-100 hover:text-blush-400 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
