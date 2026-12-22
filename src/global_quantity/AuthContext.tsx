"use client";
import React, {createContext, useState, useEffect} from "react";
import { auth } from "../lib/firebase";
import { createUserProfile, fetchSession, loginSession, logoutSession } from "../api/auth";
import type { AuthContextType, AuthState, UserData } from "../types/Auth";
import {
  User,
  sendEmailVerification,
  createUserWithEmailAndPassword,
  onIdTokenChanged,
} from "firebase/auth";

const AuthContext = createContext<AuthContextType | null>(null);

/** Keeps Firebase identity and the backend cookie session available to the app. */
export const AuthProvider = ({ children }: { children: React.ReactNode })  => {
    const [auth_in_context, setAuth] = useState<AuthState>({
        isLoggedIn: false,
        sessionLoading: true,
        account_type : ""
    });

    const [firebaseUser, setUser] = useState<User | null>(null);
    const [firebaseLoading, setFirebaseLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [userData, setUserData] = useState<UserData | null>(null);
    const appReady = !firebaseLoading && !auth_in_context.sessionLoading;

    const refresh_auth = async () => {
        try {
        const data = await fetchSession();
        if (data?.error){
            throw new Error(data?.error);
        }
        

        const payload = data.user;

        setAuth({
            isLoggedIn: true,
            sessionLoading: false,
            account_type: payload.accountType ?? "user",
        });
        setUserData({
            id: payload.id,
            username: payload.username,
            name: payload.name,
            profile_picture: payload.profile_picture,
            email: payload.email,
        });

        } catch (error) {
            console.error("Failed to restore auth session:", error);
            setAuth({
                isLoggedIn: false,
                sessionLoading: false,
                account_type: "",
            });
            setUserData(null);
        }
    };

    useEffect(() => {  
        // handle cookie-based backend session
        refresh_auth();
    }, []);

    useEffect(() => {
        // handle firebase identity
        const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);
            setFirebaseLoading(false);
        });
        return () => unsubscribe(); // cleanup
    }, []);

    const refreshUser = async () => {
        if (!auth.currentUser) return false;

        await auth.currentUser.reload();
        const refreshedUser = auth.currentUser;

        setUser(refreshedUser);

        return !!refreshedUser?.emailVerified;
    };

    const resendVerification = async () => {
        if (!auth.currentUser) {
            throw new Error("No authenticated user found.");
        }

        await sendEmailVerification(auth.currentUser, {
            url: process.env.NEXT_PUBLIC_FRONDEND_URL + "/email-verification",
            handleCodeInApp: false,
        });
    };

    const verificationWithCreatedUser = async (user : User) => {
        setUser(user);
        await sendEmailVerification(user, {
            url: process.env.NEXT_PUBLIC_FRONDEND_URL + "/email-verification",
            handleCodeInApp: false,
        });
    }

    const signup = async (
        email: string, 
        password: string,
        username: string 
    ) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const data = await createUserProfile(username);

        await sendEmailVerification(user, {
            url: process.env.NEXT_PUBLIC_FRONDEND_URL + "/email-verification",
            handleCodeInApp: false,
        });
        
        setUser(user);

        return data;
    };


    const login_auth = async (firebaseIdToken: string) => {
        try {
            const data = await loginSession(firebaseIdToken);

            setAuth({
                isLoggedIn: true,
                sessionLoading: false,
                account_type: data.accountType ?? "user",
            });

            setUserData({
                id: data.id,
                username: data.username,
                name: data.name,
                profile_picture: data.profile_picture,
                email: data.email,
            });
            return auth_in_context;
            
        } catch (error) {
            
            console.error(error);
            setAuth({
                isLoggedIn: false,
                sessionLoading: false,
                account_type: "",
            }); 
            setUserData(null);
        }
    };

    const logout_auth = async () => {
        try {
            await logoutSession();
            } catch (error) {
            console.error("logout_auth error:", error);
            } finally {
            setAuth({
                isLoggedIn: false,
                sessionLoading: false,
                account_type: "",
            });
            setUserData(null);
        }
    };

    const set_user_detail = (
        userId: string,
        data: Omit<UserData, "id">,
        type: "user" | "admin"
    ) => {      // saving user information
        let parsedData : UserData;

        if (type === "user"){
            parsedData = {
                id: userId,
                username: data["username"],
                name: data["name"],
                profile_picture: data["profile_picture"],
                email: data["email"],
            }
        }
        else if (type === "admin"){
            parsedData = {
                id: userId,
                name: data["name"],
                profile_picture: data["profile_picture"],
                email: data["email"],
            }   
        }
        if (parsedData) {
            setUserData(parsedData);
        }
    }
    
    return (
        <AuthContext.Provider 
        value={{
            auth_in_context, 
            userData, 
            searchQuery, 
            firebaseLoading,
            firebaseUser,
            appReady,
            signup,
            login_auth, 
            logout_auth, 
            set_user_detail, 
            setSearchQuery,
            refresh_auth,
            refreshUser,
            resendVerification,
            verificationWithCreatedUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
