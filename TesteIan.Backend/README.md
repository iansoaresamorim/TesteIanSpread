# Bookstore API

API REST para gerenciamento de livros, autores e gêneros desenvolvida com .NET 8 e arquitetura CQRS.

## Configuração

### Pré-requisitos
- .NET 8 SDK
- Docker Desktop

### Execução

1. **Inicie o PostgreSQL**
```bash
# Windows
start-postgres.bat

# Linux/macOS
./start-postgres.sh
```

2. **Execute as migrações**
```bash
dotnet ef database update
```

3. **Execute a aplicação**
```bash
dotnet run
```

API disponível em `http://localhost:5133` (HTTP) ou `https://localhost:7186` (HTTPS)

## Docker Services

- **PostgreSQL**: localhost:5432 (postgres/postgres123)
- **PgAdmin**: http://localhost:8080 (admin@bookstore.com/admin123)

## Endpoints

### Genres
- `GET /api/v1/genres` - Lista gêneros
- `GET /api/v1/genres/paginated` - Lista com paginação
- `GET /api/v1/genres/{id}` - Busca por ID
- `POST /api/v1/genres` - Cria gênero
- `PUT /api/v1/genres/{id}` - Atualiza gênero
- `DELETE /api/v1/genres/{id}` - Remove gênero

### Authors
- `GET /api/v1/authors` - Lista autores
- `GET /api/v1/authors/paginated` - Lista com paginação
- `GET /api/v1/authors/{id}` - Busca por ID
- `POST /api/v1/authors` - Cria autor
- `PUT /api/v1/authors/{id}` - Atualiza autor
- `DELETE /api/v1/authors/{id}` - Remove autor

### Books
- `GET /api/v1/books` - Lista livros
- `GET /api/v1/books/paginated` - Lista com paginação e filtros
- `GET /api/v1/books/{id}` - Busca por ID
- `GET /api/v1/books/by-author/{authorId}` - Lista por autor
- `GET /api/v1/books/by-genre/{genreId}` - Lista por gênero
- `POST /api/v1/books` - Cria livro
- `PUT /api/v1/books/{id}` - Atualiza livro
- `DELETE /api/v1/books/{id}` - Remove livro


## Testes

```bash
dotnet test
```
