import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { PackagePlus, Edit2, Trash2, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import mediaUpload from '../../utils/mediaUpload';
import { AuthContext } from '../../context/AuthContext';

/**
 * AdminProducts Component
 * The central catalog management interface, allowing admins to create, edit, 
 * and delete products, manage pricing, set categories, and upload images.
 */
const AdminProducts = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Current item states
    const [currentProduct, setCurrentProduct] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    // Form State
    const initialFormState = {
        name: '',
        description: '',
        price: '',
        category: ['Birthday'], // Array now
        stock: '',
        images: []
    };
    const [formData, setFormData] = useState(initialFormState);

    // Fetch all products on load
    const fetchProducts = async () => {
        try {
            const { data } = await axios.get('/api/products');
            setProducts(data.data);
        } catch (err) {
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser) {
            fetchProducts();
        }
    }, [currentUser]);

    // Handle Input Changes
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === 'checkbox' && name === 'category') {
            setFormData(prev => {
                if (checked) {
                    return { ...prev, category: [...prev.category, value] };
                } else {
                    // Prevent deselecting if it's the last category (optional strictness)
                    const updatedCategories = prev.category.filter(c => c !== value);
                    if (updatedCategories.length === 0) return prev;
                    return { ...prev, category: updatedCategories };
                }
            });
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    // Handle Image Upload to Supabase
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingImage(true);
        const toastId = toast.loading('Uploading image to Supabase...');

        try {
            // Call our utility that hits the provided Supabase bucket
            const imageUrl = await mediaUpload(file);

            // Add the returned public URL to our local form array
            setFormData(prev => ({
                ...prev,
                images: [...prev.images, imageUrl]
            }));

            toast.success('Image uploaded successfully', { id: toastId });
        } catch (error) {
            toast.error('Failed to upload image', { id: toastId });
        } finally {
            setUploadingImage(false);
            // Reset the input value so the same file could be selected again if needed
            if (e.target) e.target.value = '';
        }
    };

    // Remove an image from the array before saving
    const removeImage = (indexToRemove) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, index) => index !== indexToRemove)
        }));
    };

    // Create Product Submit
    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.post('/api/products', {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock)
            }, config);
            toast.success('Product created successfully');
            setFormData(initialFormState);
            setIsAddModalOpen(false);
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error creating product');
        } finally {
            setIsSaving(false);
        }
    };

    // Update Product Submit
    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!currentProduct) return;

        setIsSaving(true);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.put(`/api/products/${currentProduct._id}`, {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock)
            }, config);
            toast.success('Product updated successfully');
            setCurrentProduct(null);
            setFormData(initialFormState);
            setIsEditModalOpen(false);
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error updating product');
        } finally {
            setIsSaving(false);
        }
    };

    // Delete Product
    const handleDeleteConfirm = async () => {
        if (!currentProduct) return;

        setIsSaving(true);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.delete(`/api/products/${currentProduct._id}`, config);
            toast.success('Product deleted successfully');
            setCurrentProduct(null);
            setIsDeleteModalOpen(false);
            fetchProducts();
        } catch (err) {
            toast.error('Failed to delete product');
        } finally {
            setIsSaving(false);
        }
    };

    // Opens Edit Modal and prepopulates
    const openEdit = (product) => {
        setCurrentProduct(product);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            // Ensure category is always an array to prevent crashes from old data
            category: Array.isArray(product.category) ? product.category : [product.category],
            stock: product.stock,
            images: product.images || []
        });
        setIsEditModalOpen(true);
    };

    // Opens Delete Modal
    const openDelete = (product) => {
        setCurrentProduct(product);
        setIsDeleteModalOpen(true);
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Products Catalog</h1>
                <button
                    onClick={() => { setFormData(initialFormState); setIsAddModalOpen(true); }}
                    className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-rose-200"
                >
                    <PackagePlus size={20} />
                    Add Product
                </button>
            </div>

            {/* Product List Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className="p-16 flex justify-center">
                        <div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div>
                    </div>
                ) : products.length === 0 ? (
                    <div className="p-16 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                            <PackagePlus size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No products to display</h3>
                        <p className="text-slate-500 mb-6 max-w-sm">Use the "Add Product" button above to populate your store catalog.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Product</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600 w-32">Category</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600 w-24">Price</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600 w-24">Stock</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right w-32">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {products.map((product) => (
                                    <tr key={product._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                                                    {product.images?.[0] ? (
                                                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xs text-slate-400">No Img</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-slate-900 line-clamp-1">{product.name}</div>
                                                    <div className="text-sm text-slate-500 line-clamp-1" title={product.description}>{product.description}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {Array.isArray(product.category) ? product.category.map((cat, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 shrink-0">
                                                        {cat}
                                                    </span>
                                                )) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 shrink-0">
                                                        {product.category}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-800">Rs.{product.price.toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`font-medium ${product.stock <= 5 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => openEdit(product)}
                                                    className="p-2 text-slate-400 hover:text-blue-600 bg-white hover:bg-blue-50 border border-transparent hover:border-blue-100 rounded-lg transition-all"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => openDelete(product)}
                                                    className="p-2 text-slate-400 hover:text-red-600 bg-white hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Shared Product Form Component used in Modals */}
            {/* We inline the form content to easily reuse state between Add and Edit */}
            {(isAddModalOpen || isEditModalOpen) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200">

                        <div className="sticky top-0 bg-white/90 backdrop-blur px-8 py-6 border-b border-slate-100 flex justify-between items-center z-10">
                            <h2 className="text-2xl font-bold text-slate-900">
                                {isAddModalOpen ? 'Add New Product' : 'Edit Product'}
                            </h2>
                            <button
                                onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
                                className="text-slate-400 hover:text-slate-700 transition-colors p-2"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={isAddModalOpen ? handleAddSubmit : handleEditSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                {/* Product Name */}
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Product Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text" required name="name"
                                        value={formData.name} onChange={handleInputChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all placeholder:text-slate-400 font-medium"
                                        placeholder="e.g. Personalized Leather Wallet"
                                    />
                                </div>

                                {/* Price */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Price (Rs.) <span className="text-red-500">*</span></label>
                                    <input
                                        type="number" required min="0" step="0.01" name="price"
                                        value={formData.price} onChange={handleInputChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all font-medium"
                                    />
                                </div>

                                {/* Stock Count */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Stock Inventory <span className="text-red-500">*</span></label>
                                    <input
                                        type="number" required min="0" step="1" name="stock"
                                        value={formData.stock} onChange={handleInputChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all font-medium"
                                    />
                                </div>

                                {/* Category Checkboxes */}
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-3">Categories <span className="text-red-500">*</span></label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                        {[
                                            "Birthday", "Anniversary", "Wedding", "Valentine",
                                            "Christmas", "New Year", "Graduation", "For Boys",
                                            "For Girls", "Unisex", "Baby Shower", "Other"
                                        ].map((cat) => (
                                            <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    name="category"
                                                    value={cat}
                                                    checked={formData.category.includes(cat)}
                                                    onChange={handleInputChange}
                                                    className="w-4 h-4 text-rose-600 border-slate-300 rounded focus:ring-rose-500 transition-colors cursor-pointer"
                                                />
                                                <span className="text-sm font-medium text-slate-700 group-hover:text-rose-600 transition-colors">
                                                    {cat}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                    {formData.category.length === 0 && (
                                        <p className="text-xs text-red-500 mt-2 font-medium">Please select at least one category.</p>
                                    )}
                                </div>

                                {/* Description Textarea */}
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Full Description <span className="text-red-500">*</span></label>
                                    <textarea
                                        required rows="4" name="description"
                                        value={formData.description} onChange={handleInputChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all resize-none placeholder:text-slate-400 font-medium"
                                        placeholder="Provide a detailed description of the gift..."
                                    ></textarea>
                                </div>

                                {/* Supabase Image Uploader */}
                                <div className="col-span-1 md:col-span-2 border-t border-slate-100 pt-6">
                                    <label className="block text-sm font-semibold text-slate-700 mb-4">Product Images</label>

                                    {/* Current Images Preview */}
                                    {formData.images.length > 0 && (
                                        <div className="flex flex-wrap gap-4 mb-4">
                                            {formData.images.map((url, index) => (
                                                <div key={index} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 w-24 h-24 shrink-0">
                                                    <img src={url} alt="Product view" className="w-full h-full object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImage(index)}
                                                        className="absolute top-1 right-1 bg-white/90 text-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-sm"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Upload Button */}
                                    <div className="flex items-center gap-4">
                                        <label className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors border border-slate-200 ${uploadingImage ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                            <Upload size={18} />
                                            {uploadingImage ? 'Uploading to Supabase...' : 'Upload Image'}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={handleImageUpload}
                                                disabled={uploadingImage}
                                            />
                                        </label>
                                        <span className="text-xs text-slate-400 font-medium">JPG, PNG, WebP up to 5MB</span>
                                    </div>
                                </div>

                            </div>

                            {/* Form Actions */}
                            <div className="pt-6 border-t border-slate-100 flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
                                    className="px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                                    disabled={isSaving || uploadingImage}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving || uploadingImage}
                                    className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-rose-200 disabled:opacity-70"
                                >
                                    {isSaving ? (
                                        <>
                                            <div className="animate-spin h-4 w-4 border-b-2 border-white rounded-full"></div>
                                            Saving...
                                        </>
                                    ) : (
                                        isAddModalOpen ? 'Create Product' : 'Save Changes'
                                    )}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center border border-slate-200">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
                            <Trash2 size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Delete Product</h2>
                        <p className="text-slate-600 mb-8 leading-relaxed">
                            Are you sure you want to delete <span className="font-semibold text-slate-900">"{currentProduct?.name}"</span>? This action cannot be undone and will permanently remove it from the catalog.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                disabled={isSaving}
                                className="px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors w-full"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                disabled={isSaving}
                                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold transition-colors w-full shadow-lg shadow-red-200 disabled:opacity-70"
                            >
                                {isSaving ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AdminProducts;
