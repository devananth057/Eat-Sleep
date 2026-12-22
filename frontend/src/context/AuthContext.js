
import React, {
    createContext,
    useContext,
    useState
} from "react";

import {
    loginUser,
    registerUser
} from "../services/authService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [loading, setLoading] = useState(false);

    // Register
    const register = async (data) => {

        setLoading(true);

        try {

            const result = await registerUser(data);

            localStorage.setItem("token", result.token);
            localStorage.setItem("user", JSON.stringify(result.user));

            setUser(result.user);

            return result;

        } finally {

            setLoading(false);

        }

    };

    // Login
    const login = async (data) => {

        setLoading(true);

        try {

            const result = await loginUser(data);

            localStorage.setItem("token", result.token);
            localStorage.setItem("user", JSON.stringify(result.user));

            setUser(result.user);

            return result;

        } finally {

            setLoading(false);

        }

    };

    // Logout
    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);

    };

    return (

        <AuthContext.Provider value={{
            user,
            loading,
            register,
            login,
            logout
        }}>

            {children}

        </AuthContext.Provider>

    );

};

export const useAuth = () => useContext(AuthContext);
