import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/appStore';

describe('App Store', () => {
  beforeEach(() => {
    useAppStore.getState().clearNotifications();
    useAppStore.getState().setUser(null);
    useAppStore.getState().setSidebarOpen(false);
  });

  it('should initialize with default state', () => {
    const state = useAppStore.getState();
    
    expect(state.sidebarOpen).toBe(false);
    expect(state.theme).toBe('light');
    expect(state.loading).toBe(false);
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.notifications).toEqual([]);
  });

  it('should toggle sidebar', () => {
    const { setSidebarOpen } = useAppStore.getState();
    
    setSidebarOpen(true);
    expect(useAppStore.getState().sidebarOpen).toBe(true);
    
    setSidebarOpen(false);
    expect(useAppStore.getState().sidebarOpen).toBe(false);
  });

  it('should set user and authentication', () => {
    const { setUser } = useAppStore.getState();
    const user = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'admin',
    };
    
    setUser(user);
    
    const state = useAppStore.getState();
    expect(state.user).toEqual(user);
    expect(state.isAuthenticated).toBe(true);
  });

  it('should add and remove notifications', () => {
    const { addNotification, removeNotification } = useAppStore.getState();
    
    addNotification({
      type: 'success',
      title: 'Test',
      message: 'Test notification',
    });
    
    let state = useAppStore.getState();
    expect(state.notifications).toHaveLength(1);
    expect(state.notifications[0].message).toBe('Test notification');
    
    const notificationId = state.notifications[0].id;
    removeNotification(notificationId);
    
    state = useAppStore.getState();
    expect(state.notifications).toHaveLength(0);
  });

  it('should clear all notifications', () => {
    const { addNotification, clearNotifications } = useAppStore.getState();
    
    addNotification({
      type: 'success',
      title: 'Test 1',
      message: 'Test notification 1',
    });
    
    addNotification({
      type: 'error',
      title: 'Test 2',
      message: 'Test notification 2',
    });
    
    expect(useAppStore.getState().notifications).toHaveLength(2);
    
    clearNotifications();
    
    expect(useAppStore.getState().notifications).toHaveLength(0);
  });
});
