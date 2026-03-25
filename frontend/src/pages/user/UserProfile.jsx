import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { User, Mail, Shield, MapPin, Key, X, Eye, EyeOff, Edit3 } from 'lucide-react';

const sriLankaProvinces = [
    "Western", "Central", "Southern", "Northern", "Eastern",
    "North-Western", "North-Central", "Uva", "Sabaragamuwa"
];

/**
 * UserProfile Component
 * Displays and allows editing of user profile information, such as name and email.
 * Includes modals for adding/editing a shipping address and changing the account password.
 */
const UserProfile = () => {
    const { user, addAddress, updatePassword, updateProfile } = useContext(AuthContext);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    // Form states
    const [addressDetails, setAddressDetails] = useState({
        street: '', city: '', state: '', zip: '', country: 'Sri Lanka'
    });

    const [profileDetails, setProfileDetails] = useState({
        name: ''
    });

    // Password visibility toggles
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Load existing address when modal opens
    useEffect(() => {
        if (isAddressModalOpen && user?.addresses?.length > 0) {
            const lastAddress = user.addresses[user.addresses.length - 1];
            setAddressDetails({
                street: lastAddress.street || '',
                city: lastAddress.city || '',
                state: lastAddress.state || '',
                zip: lastAddress.zip || '',
                country: lastAddress.country || 'Sri Lanka'
            });
        }
    }, [isAddressModalOpen, user]);

    // Load existing profile details when modal opens
    useEffect(() => {
        if (isProfileModalOpen && user) {
            setProfileDetails({
                name: user.name || ''
            });
        }
    }, [isProfileModalOpen, user]);

    const [passwordDetails, setPasswordDetails] = useState({
        currentPassword: '', newPassword: '', confirmPassword: ''
    });

    const [addressError, setAddressError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [profileError, setProfileError] = useState('');

    const handleAddressSubmit = async (e) => {
        e.preventDefault();
        setAddressError('');

        // Validation
        if (!addressDetails.street || !addressDetails.city || !addressDetails.state || !addressDetails.zip) {
            setAddressError("All fields are required.");
            return;
        }

        if (!/^\d+$/.test(addressDetails.zip)) {
            setAddressError("Postal code must contain only numbers.");
            return;
        }

        // Handle address update logic here
        const result = await addAddress(addressDetails);

        if (result.success) {
            toast.success("Address added successfully!");
            setIsAddressModalOpen(false);
            setAddressError('');
            // Reset form
            setAddressDetails({ street: '', city: '', state: '', zip: '', country: 'Sri Lanka' });
        } else {
            setAddressError(result.message);
        }
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileError('');

        if (!profileDetails.name.trim()) {
            setProfileError("Name cannot be empty.");
            return;
        }

        const result = await updateProfile(profileDetails);

        if (result.success) {
            toast.success("Profile updated successfully!");
            setIsProfileModalOpen(false);
            setProfileError('');
        } else {
            setProfileError(result.message);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordError('');

        // Validation
        if (!passwordDetails.currentPassword) {
            setPasswordError("Current password is required.");
            return;
        }

        if (passwordDetails.newPassword.length < 6) {
            setPasswordError("New password must be at least 6 characters long.");
            return;
        }

        if (passwordDetails.newPassword !== passwordDetails.confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        // Handle password update logic here
        const result = await updatePassword(passwordDetails.currentPassword, passwordDetails.newPassword);

        if (result.success) {
            toast.success("Password updated successfully!");
            setIsPasswordModalOpen(false);
            setPasswordDetails({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setPasswordError('');
            // Reset visibility
            setShowCurrentPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);
        } else {
            setPasswordError(result.message);
        }
    };

    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full">
            <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
                <User className="text-rose-500" size={24} />
                Profile Information
            </h3>

            <div className="space-y-6 max-w-2xl">
                <div>
                    <label className="block text-sm font-semibold text-slate-500 mb-1.5 pl-1 flex items-center justify-between">
                        Full Name
                        <button
                            onClick={() => setIsProfileModalOpen(true)}
                            className="text-rose-500 hover:text-rose-600 transition-colors flex items-center gap-1 text-xs"
                        >
                            <Edit3 size={12} /> Edit
                        </button>
                    </label>
                    <div className="text-slate-900 font-medium px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100/80">
                        {user?.name || 'Not provided'}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-500 mb-1.5 pl-1 flex items-center gap-1.5">
                        Email Address <Mail size={14} className="text-slate-400" />
                    </label>
                    <div className="text-slate-900 font-medium px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100/80">
                        {user?.email || 'Not provided'}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-500 mb-1.5 pl-1 flex items-center gap-1.5">
                        Account Role <Shield size={14} className="text-slate-400" />
                    </label>
                    <div className="text-slate-900 font-medium px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100/80 capitalize">
                        {user?.role || 'user'}
                    </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => setIsAddressModalOpen(true)}
                        className="flex-1 py-3.5 px-6 rounded-2xl bg-white border-2 border-slate-200 text-slate-700 font-bold flex items-center justify-center gap-2 hover:border-rose-500 hover:text-rose-600 transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10"
                    >
                        <MapPin size={18} />
                        Manage Address
                    </button>
                    <button
                        onClick={() => setIsPasswordModalOpen(true)}
                        className="flex-1 py-3.5 px-6 rounded-2xl bg-white border-2 border-slate-200 text-slate-700 font-bold flex items-center justify-center gap-2 hover:border-rose-500 hover:text-rose-600 transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10"
                    >
                        <Key size={18} />
                        Change Password
                    </button>
                </div>
            </div>

            {/* Profile Edit Modal */}
            {isProfileModalOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                <User className="text-rose-500" />
                                Edit Profile
                            </h3>
                            <button onClick={() => { setIsProfileModalOpen(false); setProfileError(''); }} className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 hover:bg-rose-50 p-2 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleProfileSubmit} className="p-6 space-y-4">
                            {profileError && (
                                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 flex items-start gap-2">
                                    <span className="font-bold text-base leading-none mt-0.5">!</span>
                                    <span>{profileError}</span>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Full Name</label>
                                <input
                                    required
                                    type="text"
                                    value={profileDetails.name}
                                    onChange={e => setProfileDetails({ ...profileDetails, name: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all placeholder:text-slate-400 font-medium"
                                    placeholder="Enter your full name"
                                />
                            </div>
                            <div className="pt-4 mt-6 border-t border-slate-100 flex justify-end gap-3">
                                <button type="button" onClick={() => { setIsProfileModalOpen(false); setProfileError(''); }} className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-6 py-2.5 rounded-xl font-semibold text-white bg-slate-900 hover:bg-rose-500 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-rose-500/20">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Address Modal */}
            {isAddressModalOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                <MapPin className="text-rose-500" />
                                Add / Edit Address
                            </h3>
                            <button onClick={() => { setIsAddressModalOpen(false); setAddressError(''); }} className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 hover:bg-rose-50 p-2 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAddressSubmit} className="p-6 space-y-4">
                            {addressError && (
                                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 flex items-start gap-2">
                                    <span className="font-bold text-base leading-none mt-0.5">!</span>
                                    <span>{addressError}</span>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Street Address</label>
                                <input required type="text" value={addressDetails.street} onChange={e => setAddressDetails({ ...addressDetails, street: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all placeholder:text-slate-400" placeholder="123 Main St" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">City</label>
                                    <input required type="text" value={addressDetails.city} onChange={e => setAddressDetails({ ...addressDetails, city: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all" placeholder="City" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Province</label>
                                    <select
                                        required
                                        value={addressDetails.state}
                                        onChange={e => setAddressDetails({ ...addressDetails, state: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all appearance-none cursor-pointer text-slate-700"
                                    >
                                        <option value="" disabled>Select Province</option>
                                        {sriLankaProvinces.map(province => (
                                            <option key={province} value={province}>{province}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Postal Code</label>
                                    <input required type="text" value={addressDetails.zip} onChange={e => setAddressDetails({ ...addressDetails, zip: e.target.value.replace(/\D/g, '') })} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all" placeholder="12345" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Country</label>
                                    <input disabled type="text" value={addressDetails.country} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed font-medium" />
                                </div>
                            </div>
                            <div className="pt-4 mt-6 border-t border-slate-100 flex justify-end gap-3">
                                <button type="button" onClick={() => { setIsAddressModalOpen(false); setAddressError(''); }} className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-6 py-2.5 rounded-xl font-semibold text-white bg-slate-900 hover:bg-rose-500 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-rose-500/20">
                                    Save Address
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Password Modal */}
            {isPasswordModalOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                <Key className="text-rose-500" />
                                Change Password
                            </h3>
                            <button onClick={() => { setIsPasswordModalOpen(false); setPasswordError(''); setPasswordDetails({ currentPassword: '', newPassword: '', confirmPassword: '' }); }} className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 hover:bg-rose-50 p-2 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
                            {passwordError && (
                                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 flex items-start gap-2">
                                    <span className="font-bold text-base leading-none mt-0.5">!</span>
                                    <span>{passwordError}</span>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Current Password</label>
                                <div className="relative">
                                    <input
                                        required
                                        type={showCurrentPassword ? "text" : "password"}
                                        value={passwordDetails.currentPassword}
                                        onChange={e => setPasswordDetails({ ...passwordDetails, currentPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all pr-12"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">New Password</label>
                                <div className="relative">
                                    <input
                                        required
                                        type={showNewPassword ? "text" : "password"}
                                        value={passwordDetails.newPassword}
                                        onChange={e => setPasswordDetails({ ...passwordDetails, newPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all pr-12"
                                        placeholder="••••••••"
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                <p className="text-xs text-slate-500 ml-1 mt-1.5">Must be at least 6 characters long.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Confirm New Password</label>
                                <div className="relative">
                                    <input
                                        required
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={passwordDetails.confirmPassword}
                                        onChange={e => setPasswordDetails({ ...passwordDetails, confirmPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-slate-50 transition-all pr-12"
                                        placeholder="••••••••"
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                            <div className="pt-4 mt-6 border-t border-slate-100 flex justify-end gap-3">
                                <button type="button" onClick={() => { setIsPasswordModalOpen(false); setPasswordError(''); setPasswordDetails({ currentPassword: '', newPassword: '', confirmPassword: '' }); }} className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-6 py-2.5 rounded-xl font-semibold text-white bg-slate-900 hover:bg-rose-500 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-rose-500/20">
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default UserProfile;
