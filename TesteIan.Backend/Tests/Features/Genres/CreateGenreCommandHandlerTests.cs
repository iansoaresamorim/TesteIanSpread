using Xunit;
using Microsoft.EntityFrameworkCore;
using AutoMapper;
using TesteIan.Infrastructure.Data;
using TesteIan.Application.Features.Genres.Handlers;
using TesteIan.Application.Features.Genres.Commands;
using TesteIan.Application.Mappings;
using TesteIan.Domain.Entities;

namespace TesteIan.Tests.Features.Genres
{
    public class CreateGenreCommandHandlerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly CreateGenreCommandHandler _handler;

        public CreateGenreCommandHandlerTests()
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

            _handler = new CreateGenreCommandHandler(_context, _mapper);
        }

        [Fact]
        public async Task Handle_ValidGenre_ShouldCreateGenreSuccessfully()
        {
            var command = new CreateGenreCommand
            {
                Name = "Science Fiction",
                Description = "Books about science and future technology"
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.True(result.Success);
            Assert.NotNull(result.Data);
            Assert.Equal("Science Fiction", result.Data.Name);
            Assert.Equal("Books about science and future technology", result.Data.Description);
            
            var genreInDb = await _context.Genres.FirstOrDefaultAsync(g => g.Name == "Science Fiction");
            Assert.NotNull(genreInDb);
        }

        [Fact]
        public async Task Handle_DuplicateGenreName_ShouldReturnError()
        {
            var existingGenre = new Genre
            {
                Name = "Fiction",
                Description = "Fictional stories"
            };
            _context.Genres.Add(existingGenre);
            await _context.SaveChangesAsync();

            var command = new CreateGenreCommand
            {
                Name = "Fiction",
                Description = "Another fiction description"
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.False(result.Success);
            Assert.Contains("already exists", result.Message);
        }

        [Fact]
        public async Task Handle_EmptyName_ShouldCreateGenreWithEmptyName()
        {
            var command = new CreateGenreCommand
            {
                Name = "",
                Description = "Test description"
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.True(result.Success);
            Assert.Equal("", result.Data!.Name);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}