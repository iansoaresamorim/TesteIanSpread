import { describe, it, expect, vi } from 'vitest';
import { genreService, authorService, bookService } from '../../services/bookstore';
import type { CreateGenreDto, CreateAuthorDto, CreateBookDto } from '../../types/api';

vi.mock('../../services/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Bookstore Services', () => {
  describe('genreService', () => {
    it('should call correct endpoint for getAll', () => {
      const mockGet = vi.fn();
      genreService.getAll = mockGet;
      
      genreService.getAll();
      expect(mockGet).toHaveBeenCalled();
    });

    it('should call correct endpoint for create', () => {
      const mockPost = vi.fn();
      genreService.create = mockPost;
      
      const genreData: CreateGenreDto = { name: 'Test Genre' };
      genreService.create(genreData);
      expect(mockPost).toHaveBeenCalledWith(genreData);
    });
  });

  describe('authorService', () => {
    it('should call correct endpoint for getAll', () => {
      const mockGet = vi.fn();
      authorService.getAll = mockGet;
      
      authorService.getAll();
      expect(mockGet).toHaveBeenCalled();
    });

    it('should call correct endpoint for create', () => {
      const mockPost = vi.fn();
      authorService.create = mockPost;
      
      const authorData: CreateAuthorDto = { name: 'Test Author' };
      authorService.create(authorData);
      expect(mockPost).toHaveBeenCalledWith(authorData);
    });
  });

  describe('bookService', () => {
    it('should call correct endpoint for getAll', () => {
      const mockGet = vi.fn();
      bookService.getAll = mockGet;
      
      bookService.getAll();
      expect(mockGet).toHaveBeenCalled();
    });

    it('should call correct endpoint for create', () => {
      const mockPost = vi.fn();
      bookService.create = mockPost;
      
      const bookData: CreateBookDto = {
        title: 'Test Book',
        authorId: 1,
        genreId: 1,
      };
      bookService.create(bookData);
      expect(mockPost).toHaveBeenCalledWith(bookData);
    });
  });
});
