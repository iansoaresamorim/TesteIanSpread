export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: {
    data: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
  errors: string[];
}

export interface Genre {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Author {
  id: number;
  name: string;
  biography?: string;
  birthDate?: string;
  nationality?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: number;
  title: string;
  description?: string;
  publicationDate?: string;
  pages?: number;
  price?: number;
  authorId: number;
  authorName: string;
  genreId: number;
  genreName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGenreDto {
  name: string;
  description?: string;
}

export interface UpdateGenreDto {
  name: string;
  description?: string;
}

export interface CreateAuthorDto {
  name: string;
  biography?: string;
  birthDate?: string;
  nationality?: string;
}

export interface UpdateAuthorDto {
  name: string;
  biography?: string;
  birthDate?: string;
  nationality?: string;
}

export interface CreateBookDto {
  title: string;
  description?: string;
  publicationDate?: string;
  pages?: number;
  price?: number;
  authorId: number;
  genreId: number;
}

export interface UpdateBookDto {
  title: string;
  description?: string;
  publicationDate?: string;
  pages?: number;
  price?: number;
  authorId: number;
  genreId: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
}

export interface BookPaginationParams extends PaginationParams {
  authorId?: number;
  genreId?: number;
}
