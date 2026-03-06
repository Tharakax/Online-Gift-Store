import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem("userInfo");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post("/api/users/login", { email, password });
            if (data.success) {
                setUser(data.data);
                localStorage.setItem("userInfo", JSON.stringify(data.data));
                return { success: true, user: data.data };
            }
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Login failed" };
        }
    };

    const register = async (name, email, password) => {
        try {
            const { data } = await axios.post("/api/users/register", { name, email, password });
            if (data.success) {
                setUser(data.data);
                localStorage.setItem("userInfo", JSON.stringify(data.data));
                return { success: true, user: data.data };
            }
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Registration failed" };
        }
    };

    const addAddress = async (addressData) => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            const { data } = await axios.post("/api/users/address", addressData, config);
            if (data.success) {
                // Update user state with the new address
                const updatedUser = { ...user, addresses: [...(user.addresses || []), data.data] };
                setUser(updatedUser);
                localStorage.setItem("userInfo", JSON.stringify(updatedUser));
                return { success: true, message: data.message };
            }
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Failed to add address" };
        }
    };

    const updatePassword = async (currentPassword, newPassword) => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            const { data } = await axios.put("/api/users/password", { currentPassword, newPassword }, config);
            return { success: true, message: data.message };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Failed to update password" };
        }
    };

    const updateProfile = async (profileData) => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            const { data } = await axios.put("/api/users/profile", profileData, config);
            if (data.success) {
                // Keep the token from the current user object
                const updatedUser = { ...data.data, token: user.token };
                setUser(updatedUser);
                localStorage.setItem("userInfo", JSON.stringify(updatedUser));
                return { success: true, message: data.message };
            }
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Failed to update profile" };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("userInfo");
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, addAddress, updatePassword, updateProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
