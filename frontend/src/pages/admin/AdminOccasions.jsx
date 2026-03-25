import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, AlertCircle, PartyPopper } from 'lucide-react';

const ALLOWED_OCCASIONS = [
    "Birthday",
    "Anniversary",
    "Wedding",
    "ValentinesDay",
    "MothersDay",
    "FathersDay",
    "OfficeGifts"
];

const getItemsKey = (occasionString) => {
    switch (occasionString) {
        case "Birthday": return "birthdayItems";
        case "Anniversary": return "anniversaryItems";
        case "Wedding": return "weddingItems";
        case "ValentinesDay": return "valentinesDayItems";
        case "MothersDay": return "mothersDayItems";
        case "FathersDay": return "fathersDayItems";
        case "OfficeGifts": return "officeGiftItems";
        default: return "birthdayItems";
    }
};

// Admin component for creating and managing gift occasions and add-ons
const AdminOccasions = () => {
    const [occasions, setOccasions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentEditId, setCurrentEditId] = useState(null);

    const [formData, setFormData] = useState({
        occasion: "Birthday",
        basePrice: 0,
        items: [] // Array of { name: "...", price: 10 }
    });

    const [newItemName, setNewItemName] = useState("");
    const [newItemPrice, setNewItemPrice] = useState("");

    useEffect(() => {
        fetchOccasions();
    }, []);

    // Fetch all occasions from the database
    const fetchOccasions = async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get('/api/occasions');
            setOccasions(data.data);
            setIsLoading(false);
        } catch (error) {
            toast.error("Failed to load occasions");
            setIsLoading(false);
        }
    };

    // Open the modal for adding a new occasion or editing an existing one
    const handleOpenModal = (occasionData = null) => {
        if (occasionData) {
            setIsEditMode(true);
            setCurrentEditId(occasionData._id);
            const itemsKey = getItemsKey(occasionData.occasion);
            const itemsArray = occasionData[itemsKey] || [];

            setFormData({
                occasion: occasionData.occasion,
                basePrice: occasionData.basePrice || 0,
                // Ensure deep copy to avoid state mutations
                items: itemsArray.map(item => ({ name: item.name, price: item.price }))
            });
        } else {
            setIsEditMode(false);
            setCurrentEditId(null);
            setFormData({
                occasion: "Birthday",
                basePrice: 0,
                items: []
            });
        }
        setNewItemName("");
        setNewItemPrice("");
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ occasion: "Birthday", basePrice: 0, items: [] });
    };

    // Add a new sub-item (add-on) to the occasion's item list
    const handleAddItem = (e) => {
        e.preventDefault();
        const name = newItemName.trim();
        const price = parseFloat(newItemPrice);

        if (!name) {
            toast.error("Item name is required.");
            return;
        }
        if (isNaN(price) || price < 0) {
            toast.error("Please enter a valid positive price.");
            return;
        }

        // Prevent pure name duplicates
        if (formData.items.some(item => item.name.toLowerCase() === name.toLowerCase())) {
            toast.error("Item already exists in the list!");
            return;
        }

        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { name, price }]
        }));
        setNewItemName("");
        setNewItemPrice("");
    };

    const handleRemoveItem = (indexToRemove) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, idx) => idx !== indexToRemove)
        }));
    };

    // Submit the occasion form to create or update the occasion in the database
    const handleSubmit = async (e) => {
        e.preventDefault();

        const payloadKey = getItemsKey(formData.occasion);
        const payload = {
            occasion: formData.occasion,
            basePrice: formData.basePrice,
            [payloadKey]: formData.items
        };

        try {
            if (isEditMode) {
                await axios.put(`/api/occasions/${currentEditId}`, payload);
                toast.success('Occasion updated successfully');
            } else {
                await axios.post('/api/occasions', payload);
                toast.success('Occasion created successfully');
            }
            fetchOccasions();
            handleCloseModal();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this occasion?')) {
            try {
                await axios.delete(`/api/occasions/${id}`);
                toast.success('Occasion deleted successfully');
                fetchOccasions();
            } catch (error) {
                toast.error('Failed to delete occasion');
            }
        }
    };

    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 min-h-[80vh]">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                    <PartyPopper className="text-rose-500" size={28} />
                    Manage Occasions & Add-Ons
                </h2>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                >
                    <Plus size={18} /> Add Occasion
                </button>
            </div>

            {isLoading ? (
                <div className="py-20 flex justify-center">
                    <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent flex rounded-full animate-spin"></div>
                </div>
            ) : occasions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-400">
                        <PartyPopper size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No Occasions Found</h3>
                    <p className="text-slate-500 max-w-sm">Create an occasion configuration to allow users to build custom gift baskets.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {occasions.map((occ) => {
                        const itemsKey = getItemsKey(occ.occasion);
                        const items = occ[itemsKey] || [];

                        return (
                            <div key={occ._id} className="border border-slate-200 rounded-2xl p-6 bg-white hover:border-slate-300 transition-all group relative shadow-sm hover:shadow-md">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-bold text-slate-900">{occ.occasion}</h3>
                                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                        <button onClick={() => handleOpenModal(occ)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg">
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(occ._id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Base Price: </span>
                                    <span className="text-sm font-bold text-rose-500">
                                        Rs. {occ.basePrice ? occ.basePrice.toFixed(2) : "0.00"}
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider border-t border-slate-100 pt-3">
                                        Add-Ons ({items.length})
                                    </p>
                                    <div className="flex flex-col gap-2">
                                        {items.map((item, idx) => (
                                            <div key={idx} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                                                <span className="text-sm font-medium text-slate-700">{item.name}</span>
                                                <span className="text-xs font-bold text-slate-500">Rs. {item.price.toFixed(2)}</span>
                                            </div>
                                        ))}
                                        {items.length === 0 && <span className="text-sm text-slate-400 italic">No add-ons configured</span>}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 p-0">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                {isEditMode ? 'Edit Occasion' : 'Create New Occasion'}
                            </h3>
                            <button onClick={handleCloseModal} className="text-slate-400 hover:text-rose-500 transition-colors bg-white hover:bg-rose-50 p-2 rounded-xl shadow-sm">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 max-h-[80vh] overflow-y-auto">
                            <form onSubmit={handleSubmit} className="space-y-6">

                                <div className="grid grid-cols-2 gap-4">
                                    {/* Occasion Selector */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Occasion Type</label>
                                        <select
                                            value={formData.occasion}
                                            onChange={(e) => setFormData(prev => ({ ...prev, occasion: e.target.value }))}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white text-slate-700 font-medium"
                                            disabled={isEditMode}
                                        >
                                            {ALLOWED_OCCASIONS.map(occ => (
                                                <option key={occ} value={occ}>{occ}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Base Price Input */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Base Price (Rs.)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formData.basePrice}
                                            onChange={(e) => setFormData(prev => ({ ...prev, basePrice: parseFloat(e.target.value) || 0 }))}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white font-medium text-slate-900"
                                            placeholder="0.00"
                                            required
                                        />
                                    </div>
                                </div>
                                {isEditMode && <p className="text-xs text-slate-400 flex items-center gap-1"><AlertCircle size={12} /> Occasion type cannot be changed after creation.</p>}

                                {/* Items Array Builder */}
                                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                    <label className="block text-sm font-bold text-slate-700 mb-3">Optional Add-on Items</label>

                                    {/* Sub-item inputs */}
                                    <div className="flex gap-2 mb-4">
                                        <input
                                            type="text"
                                            value={newItemName}
                                            onChange={(e) => setNewItemName(e.target.value)}
                                            placeholder="Item Name (e.g. Balloon)"
                                            className="flex-grow px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white"
                                        />
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={newItemPrice}
                                            onChange={(e) => setNewItemPrice(e.target.value)}
                                            placeholder="Price (Rs.)"
                                            className="w-32 px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white font-medium"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddItem}
                                            className="px-4 py-2.5 bg-slate-800 text-white font-semibold rounded-xl hover:bg-slate-900 transition-colors flex items-center gap-2"
                                        >
                                            <Plus size={16} /> Add
                                        </button>
                                    </div>

                                    {/* Sub-items preview array */}
                                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                                        {formData.items.map((item, index) => (
                                            <div key={index} className="flex items-center justify-between bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-sm group">
                                                <span className="text-sm font-medium text-slate-700">{item.name}</span>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-sm font-bold text-emerald-600">Rs. {Number(item.price).toFixed(2)}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveItem(index)}
                                                        className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        {formData.items.length === 0 && (
                                            <p className="text-sm text-slate-400 italic text-center py-4 bg-white/50 border border-slate-200 border-dashed rounded-xl">
                                                No add-on items defined yet...
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3 sticky bottom-0 bg-white mt-auto">
                                    <button type="button" onClick={handleCloseModal} className="px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                                        Cancel
                                    </button>
                                    <button type="submit" className="px-6 py-3 rounded-xl font-semibold text-white bg-rose-500 hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/25">
                                        {isEditMode ? 'Save Changes' : 'Create Occasion'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOccasions;
