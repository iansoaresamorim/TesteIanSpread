using Xunit;
using Microsoft.EntityFrameworkCore;
using AutoMapper;
using TesteIan.Infrastructure.Data;
using TesteIan.Application.Features.Books.Handlers;
using TesteIan.Application.Features.Books.Commands;
using TesteIan.Application.Mappings;
using TesteIan.Domain.Entities;

namespace TesteIan.Tests.Features.Books
{
    public class CreateBookCommandHandlerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly CreateBookCommandHandler _handler;

        public CreateBookCommandHandlerTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);

            var mapperConfig = new MapperConfiguration(cfg =>
            {
                cfg.AddProfile<MappingProfile>();
            });
            _mapper = mapperConfig.CreateMapper();

            _handler = new CreateBookCommandHandler(_context, _mapper);
        }

        [Fact]
        public async Task Handle_ValidBook_ShouldCreateBookSuccessfully()
        {
            var author = new Author { Name = "Test Author", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            var genre = new Genre { Name = "Test Genre", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            
            _context.Authors.Add(author);
            _context.Genres.Add(genre);
            await _context.SaveChangesAsync();

            var command = new CreateBookCommand
            {
                Title = "Test Book",
                Description = "A test book",
                PublicationDate = new DateOnly(2023, 1, 1),
                Pages = 300,
                Price = 29.99m,
                AuthorId = author.Id,
                GenreId = genre.Id
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.True(result.Success);
            Assert.NotNull(result.Data);
            Assert.Equal("Test Book", result.Data.Title);
            Assert.Equal("A test book", result.Data.Description);
            Assert.Equal(new DateOnly(2023, 1, 1), result.Data.PublicationDate);
            Assert.Equal(300, result.Data.Pages);
            Assert.Equal(29.99m, result.Data.Price);
            Assert.Equal(author.Id, result.Data.AuthorId);
            Assert.Equal(genre.Id, result.Data.GenreId);
            
            var bookInDb = await _context.Books.FirstOrDefaultAsync(b => b.Title == "Test Book");
            Assert.NotNull(bookInDb);
        }

        [Fact]
        public async Task Handle_NonExistentAuthor_ShouldReturnError()
        {
            var genre = new Genre { Name = "Test Genre", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            _context.Genres.Add(genre);
            await _context.SaveChangesAsync();

            var command = new CreateBookCommand
            {
                Title = "Test Book",
                AuthorId = 999,
                GenreId = genre.Id
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.False(result.Success);
            Assert.Contains("Author not found", result.Message);
        }

        [Fact]
        public async Task Handle_NonExistentGenre_ShouldReturnError()
        {
            var author = new Author { Name = "Test Author", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            _context.Authors.Add(author);
            await _context.SaveChangesAsync();

            var command = new CreateBookCommand
            {
                Title = "Test Book",
                AuthorId = author.Id,
                GenreId = 999
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.False(result.Success);
            Assert.Contains("Genre not found", result.Message);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}