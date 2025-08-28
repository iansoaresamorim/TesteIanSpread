import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
} from '@mui/material';
import {
  Book as BookIcon,
  Person as PersonIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { useBooks } from '../hooks/useBooks';
import { useAuthors } from '../hooks/useAuthors';
import { useGenres } from '../hooks/useGenres';

const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <Card>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" component="h2">
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            backgroundColor: color,
            borderRadius: '50%',
            p: 2,
            color: 'white',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export const Dashboard: React.FC = () => {
  const { data: books, isLoading: booksLoading } = useBooks();
  const { data: authors, isLoading: authorsLoading } = useAuthors();
  const { data: genres, isLoading: genresLoading } = useGenres();

  if (booksLoading || authorsLoading || genresLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Carregando...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total de Livros"
            value={books?.length || 0}
            icon={<BookIcon />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total de Autores"
            value={authors?.length || 0}
            icon={<PersonIcon />}
            color="#388e3c"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total de Gêneros"
            value={genres?.length || 0}
            icon={<CategoryIcon />}
            color="#f57c00"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Bem-vindo ao Sistema de Gerenciamento de Livraria
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Use o menu lateral para navegar entre as diferentes seções do sistema.
          Você pode gerenciar livros, autores e gêneros através das respectivas páginas.
        </Typography>
      </Paper>
    </Box>
  );
};
