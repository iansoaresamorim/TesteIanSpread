using MediatR;
using Microsoft.AspNetCore.Mvc;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Books.Commands;
using TesteIan.Application.Features.Books.Queries;
using TesteIan.Application.Validators;
using FluentValidation;

namespace TesteIan.Controllers.V1
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    [Produces("application/json")]
    public class BooksController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IValidator<CreateBookDto> _createValidator;
        private readonly IValidator<UpdateBookDto> _updateValidator;

        public BooksController(
            IMediator mediator, 
            IValidator<CreateBookDto> createValidator,
            IValidator<UpdateBookDto> updateValidator)
        {
            _mediator = mediator;
            _createValidator = createValidator;
            _updateValidator = updateValidator;
        }

        /// <summary>
        /// Get all books
        /// </summary>
        /// <returns>List of all books</returns>
        /// <response code="200">Returns the list of books</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _mediator.Send(new GetAllBooksQuery());
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get books with pagination and filtering
        /// </summary>
        /// <param name="page">Page number (default: 1)</param>
        /// <param name="pageSize">Page size (default: 10)</param>
        /// <param name="searchTerm">Search term for filtering</param>
        /// <param name="authorId">Filter by author ID</param>
        /// <param name="genreId">Filter by genre ID</param>
        /// <returns>Paginated list of books</returns>
        /// <response code="200">Returns the paginated list of books</response>
        /// <response code="400">If the request parameters are invalid</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("paginated")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetPaginated(
            [FromQuery] int page = 1, 
            [FromQuery] int pageSize = 10, 
            [FromQuery] string? searchTerm = null,
            [FromQuery] int? authorId = null,
            [FromQuery] int? genreId = null)
        {
            if (page < 1 || pageSize < 1 || pageSize > 100)
            {
                return BadRequest("Page must be >= 1 and PageSize must be between 1 and 100");
            }

            var query = new GetBooksPaginatedQuery
            {
                Page = page,
                PageSize = pageSize,
                SearchTerm = searchTerm,
                AuthorId = authorId,
                GenreId = genreId
            };

            var result = await _mediator.Send(query);
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get a specific book by ID
        /// </summary>
        /// <param name="id">Book ID</param>
        /// <returns>Book details</returns>
        /// <response code="200">Returns the book</response>
        /// <response code="404">If the book is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _mediator.Send(new GetBookByIdQuery { Id = id });
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get books by author
        /// </summary>
        /// <param name="authorId">Author ID</param>
        /// <returns>List of books by the specified author</returns>
        /// <response code="200">Returns the list of books</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("by-author/{authorId}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetByAuthor(int authorId)
        {
            var result = await _mediator.Send(new GetBooksByAuthorQuery { AuthorId = authorId });
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get books by genre
        /// </summary>
        /// <param name="genreId">Genre ID</param>
        /// <returns>List of books in the specified genre</returns>
        /// <response code="200">Returns the list of books</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("by-genre/{genreId}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetByGenre(int genreId)
        {
            var result = await _mediator.Send(new GetBooksByGenreQuery { GenreId = genreId });
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Create a new book
        /// </summary>
        /// <param name="createBookDto">Book creation data</param>
        /// <returns>Created book</returns>
        /// <response code="201">Returns the newly created book</response>
        /// <response code="400">If the book data is invalid</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Create([FromBody] CreateBookDto createBookDto)
        {
            var validationResult = await _createValidator.ValidateAsync(createBookDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(validationResult.Errors.Select(e => e.ErrorMessage));
            }

            var command = new CreateBookCommand
            {
                Title = createBookDto.Title,
                Description = createBookDto.Description,
                PublicationDate = createBookDto.PublicationDate,
                Pages = createBookDto.Pages,
                Price = createBookDto.Price,
                AuthorId = createBookDto.AuthorId,
                GenreId = createBookDto.GenreId
            };

            var result = await _mediator.Send(command);
            
            if (result.Success)
                return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
            
            if (result.Message.Contains("not found") || result.Message.Contains("already exists"))
                return BadRequest(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Update an existing book
        /// </summary>
        /// <param name="id">Book ID</param>
        /// <param name="updateBookDto">Book update data</param>
        /// <returns>Updated book</returns>
        /// <response code="200">Returns the updated book</response>
        /// <response code="400">If the book data is invalid</response>
        /// <response code="404">If the book is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBookDto updateBookDto)
        {
            var validationResult = await _updateValidator.ValidateAsync(updateBookDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(validationResult.Errors.Select(e => e.ErrorMessage));
            }

            var command = new UpdateBookCommand
            {
                Id = id,
                Title = updateBookDto.Title,
                Description = updateBookDto.Description,
                PublicationDate = updateBookDto.PublicationDate,
                Pages = updateBookDto.Pages,
                Price = updateBookDto.Price,
                AuthorId = updateBookDto.AuthorId,
                GenreId = updateBookDto.GenreId
            };

            var result = await _mediator.Send(command);
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("Book not found"))
                return NotFound(result);
            
            if (result.Message.Contains("not found") || result.Message.Contains("already exists"))
                return BadRequest(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Delete a book
        /// </summary>
        /// <param name="id">Book ID</param>
        /// <returns>Deletion result</returns>
        /// <response code="200">If the book was deleted successfully</response>
        /// <response code="404">If the book is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _mediator.Send(new DeleteBookCommand { Id = id });
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            return StatusCode(500, result);
        }
    }
}