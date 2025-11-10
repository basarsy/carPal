import { createContext, useContext, ReactNode } from 'react';
import { trpc } from '@/lib/trpc';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface AuthContextType {
  user: any | null;
  setUser: (user: any | null) => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const utils = trpc.useUtils();

  const { data: authData, isLoading } = trpc.auth.isAuthenticated.useQuery();
  
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      // Store token in localStorage as fallback
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
      }
      
      utils.auth.isAuthenticated.invalidate();
      toast.success('Logged in successfully!');
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error(error.message || 'Login failed');
    },
  });

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      // Store token in localStorage as fallback
      localStorage.setItem('auth_token', data.token);
      utils.auth.isAuthenticated.invalidate();
      toast.success('Account created successfully!');
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error(error.message || 'Registration failed');
    },
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      // Clear token from localStorage
      localStorage.removeItem('auth_token');
      // Reset the query data immediately instead of just invalidating
      utils.auth.isAuthenticated.setData(undefined, { 
        isAuthenticated: false, 
        user: null 
      });
      toast.success('Logged out successfully');
      navigate('/');
    },
  });

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password });
  };

  const register = async (email: string, password: string, name: string) => {
    await registerMutation.mutateAsync({ email, password, name });
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  const setUser = (newUser: any | null) => {
    // Update the auth query data immediately
    utils.auth.isAuthenticated.setData(undefined, {
      isAuthenticated: !!newUser,
      user: newUser,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user: authData?.user || null,
        setUser,
        isLoading,
        isAuthenticated: authData?.isAuthenticated || false,
        login,
        register,
        logout,
      }}
    >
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

