import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { authApi, usersApi } from '@/services/api';
import type { LoginRequest } from '@/types';

export function useAuth() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout: storeLogout } = useAuthStore();

  // Fetch current user on mount
  const { data: currentUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => usersApi.getMe(),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: isLoading, // Only fetch on initial load
  });

  useEffect(() => {
    if (!isLoadingUser) {
      if (currentUser) {
        setUser(currentUser);
      }
      setLoading(false);
    }
  }, [currentUser, isLoadingUser, setUser, setLoading]);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: async (response) => {
      if (response.mfa_required) {
        // Return the response so the component can handle MFA flow
        return response;
      }
      // Fetch the full user profile
      const fullUser = await usersApi.getMe();
      setUser(fullUser);
      queryClient.setQueryData(['currentUser'], fullUser);
      navigate('/dashboard');
      return response;
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
    onError: () => {
      // Even on error, clear local state
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
  });

  const login = useCallback(
    (data: LoginRequest) => loginMutation.mutateAsync(data),
    [loginMutation],
  );

  const logout = useCallback(
    () => logoutMutation.mutate(),
    [logoutMutation],
  );

  return {
    user,
    isAuthenticated,
    isLoading: isLoading || isLoadingUser,
    login,
    logout,
    loginError: loginMutation.error,
    isLoggingIn: loginMutation.isPending,
  };
}
