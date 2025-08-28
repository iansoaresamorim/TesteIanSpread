import { apiClient } from './api';
import type {
  CreateGenreDto,
  UpdateGenreDto,
  CreateAuthorDto,
  UpdateAuthorDto,
  CreateBookDto,
  UpdateBookDto,
  PaginationParams,
  BookPaginationParams,
} from '../types/api';

export const genreService = {
  getAll: () =>
    apiClient.get('/genres'),

  getPaginated: (params: PaginationParams) =>
    apiClient.get('/genres/paginated', { params }),

  getById: (id: number) =>
    apiClient.get(`/genres/${id}`),

  create: (data: CreateGenreDto) =>
    apiClient.post('/genres', data),

  update: (id: number, data: UpdateGenreDto) =>
    apiClient.put(`/genres/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/genres/${id}`),
};

export const authorService = {
  getAll: () =>
    apiClient.get('/authors'),

  getPaginated: (params: PaginationParams) =>
    apiClient.get('/authors/paginated', { params }),

  getById: (id: number) =>
    apiClient.get(`/authors/${id}`),

  create: (data: CreateAuthorDto) =>
    apiClient.post('/authors', data),

  update: (id: number, data: UpdateAuthorDto) =>
    apiClient.put(`/authors/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/authors/${id}`),
};

export const bookService = {
  getAll: () =>
    apiClient.get('/books'),

  getPaginated: (params: BookPaginationParams) =>
    apiClient.get('/books/paginated', { params }),

  getById: (id: number) =>
    apiClient.get(`/books/${id}`),

  getByAuthor: (authorId: number) =>
    apiClient.get(`/books/by-author/${authorId}`),

  getByGenre: (genreId: number) =>
    apiClient.get(`/books/by-genre/${genreId}`),

  create: (data: CreateBookDto) =>
    apiClient.post('/books', data),

  update: (id: number, data: UpdateBookDto) =>
    apiClient.put(`/books/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/books/${id}`),
};
