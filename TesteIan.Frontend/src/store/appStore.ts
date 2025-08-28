import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AppState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  loading: boolean;
  
  user: User | null;
  isAuthenticated: boolean;
  
  notifications: Notification[];
  
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLoading: (loading: boolean) => void;
  setUser: (user: User | null) => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        sidebarOpen: false,
        theme: 'light',
        loading: false,
        user: null,
        isAuthenticated: false,
        notifications: [],

        setSidebarOpen: (open) =>
          set({ sidebarOpen: open }, false, 'setSidebarOpen'),

        setTheme: (theme) =>
          set({ theme }, false, 'setTheme'),

        setLoading: (loading) =>
          set({ loading }, false, 'setLoading'),

        setUser: (user) =>
          set(
            { user, isAuthenticated: !!user },
            false,
            'setUser'
          ),

        addNotification: (notification) => {
          const id = Date.now().toString();
          const newNotification = { ...notification, id };
          set(
            { notifications: [...get().notifications, newNotification] },
            false,
            'addNotification'
          );
          
          if (notification.duration !== 0) {
            setTimeout(() => {
              get().removeNotification(id);
            }, notification.duration || 5000);
          }
        },

        removeNotification: (id) =>
          set(
            {
              notifications: get().notifications.filter((n) => n.id !== id),
            },
            false,
            'removeNotification'
          ),

        clearNotifications: () =>
          set({ notifications: [] }, false, 'clearNotifications'),
      }),
      {
        name: 'bookstore-app-storage',
        partialize: (state) => ({
          theme: state.theme,
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    {
      name: 'bookstore-app-store',
    }
  )
);

export const useUser = () => useAppStore((state) => state.user);
export const useIsAuthenticated = () => useAppStore((state) => state.isAuthenticated);
export const useTheme = () => useAppStore((state) => state.theme);
export const useSidebarOpen = () => useAppStore((state) => state.sidebarOpen);
export const useLoading = () => useAppStore((state) => state.loading);
export const useNotifications = () => useAppStore((state) => state.notifications);
