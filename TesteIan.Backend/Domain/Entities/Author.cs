using System.ComponentModel.DataAnnotations;

namespace TesteIan.Domain.Entities
{
    public class Author
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [MaxLength(1000)]
        public string? Biography { get; set; }
        
        public DateOnly? BirthDate { get; set; }
        
        [MaxLength(100)]
        public string? Nationality { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        public virtual ICollection<Book> Books { get; set; } = new List<Book>();
    }
}