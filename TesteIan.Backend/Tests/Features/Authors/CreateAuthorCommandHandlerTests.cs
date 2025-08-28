using Xunit;
using Microsoft.EntityFrameworkCore;
using AutoMapper;
using TesteIan.Infrastructure.Data;
using TesteIan.Application.Features.Authors.Handlers;
using TesteIan.Application.Features.Authors.Commands;
using TesteIan.Application.Mappings;
using TesteIan.Domain.Entities;

namespace TesteIan.Tests.Features.Authors
{
    public class CreateAuthorCommandHandlerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly CreateAuthorCommandHandler _handler;

        public CreateAuthorCommandHandlerTests()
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

            _handler = new CreateAuthorCommandHandler(_context, _mapper);
        }

        [Fact]
        public async Task Handle_ValidAuthor_ShouldCreateAuthorSuccessfully()
        {
            var command = new CreateAuthorCommand
            {
                Name = "J.K. Rowling",
                Biography = "British author known for Harry Potter series",
                BirthDate = new DateOnly(1965, 7, 31),
                Nationality = "British"
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.True(result.Success);
            Assert.NotNull(result.Data);
            Assert.Equal("J.K. Rowling", result.Data.Name);
            Assert.Equal("British author known for Harry Potter series", result.Data.Biography);
            Assert.Equal(new DateOnly(1965, 7, 31), result.Data.BirthDate);
            Assert.Equal("British", result.Data.Nationality);
            
            var authorInDb = await _context.Authors.FirstOrDefaultAsync(a => a.Name == "J.K. Rowling");
            Assert.NotNull(authorInDb);
        }

        [Fact]
        public async Task Handle_MinimalAuthorInfo_ShouldCreateAuthorSuccessfully()
        {
            var command = new CreateAuthorCommand
            {
                Name = "Unknown Author"
            };

            var result = await _handler.Handle(command, CancellationToken.None);

            Assert.True(result.Success);
            Assert.NotNull(result.Data);
            Assert.Equal("Unknown Author", result.Data.Name);
            Assert.Null(result.Data.Biography);
            Assert.Null(result.Data.BirthDate);
            Assert.Null(result.Data.Nationality);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}