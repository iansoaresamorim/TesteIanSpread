using Microsoft.EntityFrameworkCore;
using TesteIan.Domain.Entities;

namespace TesteIan.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<Author> Authors { get; set; }
        public DbSet<Genre> Genres { get; set; }
        public DbSet<Book> Books { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Author>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Biography).HasMaxLength(1000);
                entity.Property(e => e.Nationality).HasMaxLength(100);
                entity.Property(e => e.BirthDate).HasColumnType("date");
                entity.HasIndex(e => e.Name);
            });

            modelBuilder.Entity<Genre>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Description).HasMaxLength(500);
                entity.HasIndex(e => e.Name).IsUnique();
            });

            modelBuilder.Entity<Book>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Description).HasMaxLength(2000);
                entity.Property(e => e.Price).HasColumnType("decimal(10,2)");
                entity.Property(e => e.PublicationDate).HasColumnType("date");
                
                entity.HasIndex(e => e.Title);

                entity.HasOne(e => e.Author)
                    .WithMany(a => a.Books)
                    .HasForeignKey(e => e.AuthorId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Genre)
                    .WithMany(g => g.Books)
                    .HasForeignKey(e => e.GenreId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            SeedData(modelBuilder);
        }

        private static void SeedData(ModelBuilder modelBuilder)
        {
            var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            modelBuilder.Entity<Genre>().HasData(
                new Genre { Id = 1, Name = "Fiction", Description = "Fictional stories and novels", CreatedAt = seedDate, UpdatedAt = seedDate },
                new Genre { Id = 2, Name = "Science Fiction", Description = "Science fiction and futuristic stories", CreatedAt = seedDate, UpdatedAt = seedDate },
                new Genre { Id = 3, Name = "Mystery", Description = "Mystery and detective stories", CreatedAt = seedDate, UpdatedAt = seedDate }
            );

            modelBuilder.Entity<Author>().HasData(
                new Author { Id = 1, Name = "J.K. Rowling", Biography = "British author, best known for the Harry Potter series", Nationality = "British", BirthDate = new DateOnly(1965, 7, 31), CreatedAt = seedDate, UpdatedAt = seedDate },
                new Author { Id = 2, Name = "Isaac Asimov", Biography = "American author and professor, known for science fiction works", Nationality = "American", BirthDate = new DateOnly(1920, 1, 2), CreatedAt = seedDate, UpdatedAt = seedDate },
                new Author { Id = 3, Name = "Agatha Christie", Biography = "British writer known for detective novels", Nationality = "British", BirthDate = new DateOnly(1890, 9, 15), CreatedAt = seedDate, UpdatedAt = seedDate }
            );

            modelBuilder.Entity<Book>().HasData(
                new Book { Id = 1, Title = "Harry Potter and the Philosopher's Stone", PublicationDate = new DateOnly(1997, 6, 26), AuthorId = 1, GenreId = 1, CreatedAt = seedDate, UpdatedAt = seedDate },
                new Book { Id = 2, Title = "Foundation", PublicationDate = new DateOnly(1951, 5, 1), AuthorId = 2, GenreId = 2, CreatedAt = seedDate, UpdatedAt = seedDate },
                new Book { Id = 3, Title = "Murder on the Orient Express", PublicationDate = new DateOnly(1934, 1, 1), AuthorId = 3, GenreId = 3, CreatedAt = seedDate, UpdatedAt = seedDate }
            );
        }

        public override int SaveChanges()
        {
            UpdateTimestamps();
            return base.SaveChanges();
        }

        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            UpdateTimestamps();
            return await base.SaveChangesAsync(cancellationToken);
        }

        private void UpdateTimestamps()
        {
            var entries = ChangeTracker
                .Entries()
                .Where(e => e.Entity is Author || e.Entity is Genre || e.Entity is Book);

            foreach (var entityEntry in entries)
            {
                if (entityEntry.Entity is Author author)
                {
                    if (entityEntry.State == EntityState.Modified)
                        author.UpdatedAt = DateTime.UtcNow;
                }
                else if (entityEntry.Entity is Genre genre)
                {
                    if (entityEntry.State == EntityState.Modified)
                        genre.UpdatedAt = DateTime.UtcNow;
                }
                else if (entityEntry.Entity is Book book)
                {
                    if (entityEntry.State == EntityState.Modified)
                        book.UpdatedAt = DateTime.UtcNow;
                }
            }
        }
    }
}