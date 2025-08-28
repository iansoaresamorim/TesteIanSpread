import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { useBooks, useDeleteBook } from '../hooks/useBooks';
import { useAuthors } from '../hooks/useAuthors';
import { useGenres } from '../hooks/useGenres';
import { formatCurrency, formatDate } from '../utils/format';
import { translateErrorMessage } from '../utils/translations';
import { CreateBookModal } from '../components/CreateBookModal';
import { EditBookModal } from '../components/EditBookModal';

export const Books: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string>('');

  const { data: books = [], isLoading: booksLoading } = useBooks();
  const { data: authors = [] } = useAuthors();
  const { data: genres = [] } = useGenres();
  const deleteBook = useDeleteBook();

  const booksArray = Array.isArray(books) ? books : [];
  const authorsArray = Array.isArray(authors) ? authors : [];
  const genresArray = Array.isArray(genres) ? genres : [];

  const handleMenuClick = (book: any) => (event: React.MouseEvent<HTMLElement>) => {
    setSelectedBook(book);
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedBook(null);
  };

  const handleEditClick = () => {
    setEditModalOpen(true);
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    setDeleteError('');
    setDeleteDialogOpen(true);
    setAnchorEl(null);
  };

  const handleDeleteConfirm = async () => {
    if (selectedBook) {
      try {
        setDeleteError('');
        
        const bookId = selectedBook.id || selectedBook.Id || selectedBook.ID;
        
        if (!bookId) {
          return;
        }
        
        await deleteBook.mutateAsync(bookId);
        setDeleteDialogOpen(false);
        setSelectedBook(null);
      } catch (error: any) {
        let errorMessage = 'Erro ao excluir livro. Tente novamente.';
        
        if (error?.response?.data?.Message) {
          errorMessage = translateErrorMessage(error.response.data.Message);
        } else if (error?.response?.data?.message) {
          errorMessage = translateErrorMessage(error.response.data.message);
        } else if (error?.message) {
          errorMessage = translateErrorMessage(error.message);
        }
        
        setDeleteError(errorMessage);
      }
    }
  };

  const getAuthorName = (authorId: number) => {
    const author = authorsArray.find((a: any) => {
      const id = a.id || a.Id || a.ID;
      return id === authorId;
    });
    return author?.name || author?.Name || 'Autor desconhecido';
  };

  const getGenreName = (genreId: number) => {
    const genre = genresArray.find((g: any) => {
      const id = g.id || g.Id || g.ID;
      return id === genreId;
    });
    return genre?.name || genre?.Name || 'Gênero desconhecido';
  };

  const filteredBooks = booksArray.filter((book: any) => {
    const bookTitle = book.title || book.Title || '';
    const authorId = book.authorId || book.AuthorId;
    const authorName = getAuthorName(authorId);
    
    return bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
           authorName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (booksLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Carregando livros...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Livros
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreateModalOpen(true)}
        >
          Novo Livro
        </Button>
      </Box>

      <Box mb={3}>
        <TextField
          fullWidth
          placeholder="Buscar livros por título ou autor..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Grid container spacing={3}>
        {filteredBooks.map((book: any) => (
          <Grid item xs={12} sm={6} md={4} key={book.id || book.Id || book.ID}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
                    {book?.title || book?.Title || 'Título não disponível'}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={handleMenuClick(book)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                <Typography color="text.secondary" gutterBottom>
                  Autor: {getAuthorName(book?.authorId || book?.AuthorId)}
                </Typography>

                <Box mb={2}>
                  <Chip
                    label={getGenreName(book?.genreId || book?.GenreId)}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" mb={2}>
                  {(book?.description || book?.Description)?.substring(0, 100)}
                  {(book?.description || book?.Description) && (book.description || book.Description).length > 100 && '...'}
                </Typography>

                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6" color="primary">
                    {formatCurrency(book?.price || book?.Price)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(book?.publicationDate || book?.PublicationDate)}
                  </Typography>
                </Box>

                <Box mt={2}>
                  <Typography variant="caption" color="text.secondary">
                    ID: {book.id || book.Id || book.ID || 'N/A'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredBooks.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="text.secondary">
            {searchTerm ? 'Nenhum livro encontrado' : 'Nenhum livro cadastrado'}
          </Typography>
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEditClick}>
          <EditIcon sx={{ mr: 1 }} />
          Editar
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <DeleteIcon sx={{ mr: 1 }} />
          Excluir
        </MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedBook(null);
          setDeleteError('');
        }}
      >
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          <DialogContentText>
            Tem certeza que deseja excluir o livro "{selectedBook?.title || selectedBook?.Title || 'livro selecionado'}"?
            Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteDialogOpen(false);
            setSelectedBook(null);
            setDeleteError('');
          }}>
            Cancelar
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={deleteBook.isPending}
          >
            {deleteBook.isPending ? 'Excluindo...' : 'Excluir'}
          </Button>
        </DialogActions>
      </Dialog>

      <CreateBookModal 
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      <EditBookModal
        open={editModalOpen}
        book={selectedBook}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedBook(null);
        }}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedBook(null);
        }}
      />
    </Box>
  );
};
