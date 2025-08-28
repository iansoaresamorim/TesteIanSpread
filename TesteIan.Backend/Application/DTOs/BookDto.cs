namespace TesteIan.Application.DTOs
{
    public class BookDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateOnly? PublicationDate { get; set; }
        public int? Pages { get; set; }
        public decimal? Price { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        public int AuthorId { get; set; }
        public string AuthorName { get; set; } = string.Empty;
        
        public int GenreId { get; set; }
        public string GenreName { get; set; } = string.Empty;
    }

    public class CreateBookDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateOnly? PublicationDate { get; set; }
        public int? Pages { get; set; }
        public decimal? Price { get; set; }
        public int AuthorId { get; set; }
        public int GenreId { get; set; }
    }

    public class UpdateBookDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateOnly? PublicationDate { get; set; }
        public int? Pages { get; set; }
        public decimal? Price { get; set; }
        public int AuthorId { get; set; }
        public int GenreId { get; set; }
    }
}