/// <reference types="vitest" />

import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Dashboard } from '../../pages/Dashboard';

vi.mock('../../hooks/useBooks', () => ({
  useBooks: () => ({
    data: [
      { id: 1, title: 'Test Book 1' },
      { id: 2, title: 'Test Book 2' },
    ],
    isLoading: false,
  }),
}));

vi.mock('../../hooks/useAuthors', () => ({
  useAuthors: () => ({
    data: [
      { id: 1, name: 'Test Author 1' },
      { id: 2, name: 'Test Author 2' },
    ],
    isLoading: false,
  }),
}));

vi.mock('../../hooks/useGenres', () => ({
  useGenres: () => ({
    data: [
      { id: 1, name: 'Test Genre 1' },
    ],
    isLoading: false,
  }),
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const theme = createTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

describe('Dashboard', () => {
  it('renders dashboard title', () => {
    render(
      <TestWrapper>
        <Dashboard />
      </TestWrapper>
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('displays correct stats', () => {
    render(
      <TestWrapper>
        <Dashboard />
      </TestWrapper>
    );

    expect(screen.getByText('Total de Livros')).toBeInTheDocument();
    const booksCards = screen.getAllByText('2');
    expect(booksCards).toHaveLength(2);

    expect(screen.getByText('Total de Autores')).toBeInTheDocument();

    expect(screen.getByText('Total de Gêneros')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('displays welcome message', () => {
    render(
      <TestWrapper>
        <Dashboard />
      </TestWrapper>
    );

    expect(screen.getByText('Bem-vindo ao Sistema de Gerenciamento de Livraria')).toBeInTheDocument();
  });
});
