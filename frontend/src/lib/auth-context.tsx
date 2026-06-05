'use client';

import {createContext, useContext, useState, useEffect, useCallback, type ReactNode} from 'react';
import {setTokenGetter} from './api-client';

interface AuthState {
    user: any | null;
    isLoading: boolean;
    login: (email: string, password: string, mood?: string) => Promise<void>;
    logout: () => void;
    accessToken: string | null;
    refreshSession: () => Promise<String | null>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({children}: {children: ReactNode}) {
    const [user, setUser] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [accessToken, setAccessToken] = useState<string | null>(null);

    useEffect(() => {
        setTokenGetter(() => accessToken);
    }, [accessToken]);

    useEffect(() => {
        const handler = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            if (detail) setAccessToken(detail);
        };
        window.addEventListener('tokenRefreshed', handler);
        return () => window.removeEventListener('tokenRefreshed', handler);
    }, []);
    
    const refreshSession = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:3001/api/auth/refresh', {
                method: 'POST',
                credentials: 'include',
            });
            if (!response.ok) return null;
            const data = await response.json();
            setAccessToken(data.accessToken);

            const meRes = await fetch('http://localhost:3001/api/auth/me', {
                headers: {Authorization: `Bearer ${data.accessToken}`},
            });
            if (!meRes.ok) return null;
            const meData = await meRes.json();
            setUser(meData);

            return data.accessToken;
        } catch {
            return null;
        }
    }, []);

    const login = useCallback(async (email: string, password: string, mood?: string) => {
        const res = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email, password, mood}),
            credentials: 'include',
        });
        if (!res.ok) {
            const errorData = await res.json();
            const msg = Array.isArray(errorData.message)
                ? errorData.message[0]
                : errorData.message || 'Email atau password salah';
            throw new Error(msg);
        }
        const data = await res.json();
        setAccessToken(data.accessToken);
        setUser(data.user);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setAccessToken(null);
        window.location.href = '/login';
    }, []);

    useEffect(() => {
        if (!user) {
            refreshSession().finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [refreshSession, user]);

    return (
        <AuthContext.Provider value={{user, isLoading, login, logout, accessToken, refreshSession}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

