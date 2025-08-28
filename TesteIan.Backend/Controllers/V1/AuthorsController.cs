using MediatR;
using Microsoft.AspNetCore.Mvc;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Authors.Commands;
using TesteIan.Application.Features.Authors.Queries;
using TesteIan.Application.Validators;
using FluentValidation;

namespace TesteIan.Controllers.V1
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    [Produces("application/json")]
    public class AuthorsController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IValidator<CreateAuthorDto> _createValidator;
        private readonly IValidator<UpdateAuthorDto> _updateValidator;

        public AuthorsController(
            IMediator mediator, 
            IValidator<CreateAuthorDto> createValidator,
            IValidator<UpdateAuthorDto> updateValidator)
        {
            _mediator = mediator;
            _createValidator = createValidator;
            _updateValidator = updateValidator;
        }

        /// <summary>
        /// Get all authors
        /// </summary>
        /// <returns>List of all authors</returns>
        /// <response code="200">Returns the list of authors</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _mediator.Send(new GetAllAuthorsQuery());
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get authors with pagination
        /// </summary>
        /// <param name="page">Page number (default: 1)</param>
        /// <param name="pageSize">Page size (default: 10)</param>
        /// <param name="searchTerm">Search term for filtering</param>
        /// <returns>Paginated list of authors</returns>
        /// <response code="200">Returns the paginated list of authors</response>
        /// <response code="400">If the request parameters are invalid</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("paginated")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetPaginated([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string? searchTerm = null)
        {
            if (page < 1 || pageSize < 1 || pageSize > 100)
            {
                return BadRequest("Page must be >= 1 and PageSize must be between 1 and 100");
            }

            var query = new GetAuthorsPaginatedQuery
            {
                Page = page,
                PageSize = pageSize,
                SearchTerm = searchTerm
            };

            var result = await _mediator.Send(query);
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get a specific author by ID
        /// </summary>
        /// <param name="id">Author ID</param>
        /// <returns>Author details</returns>
        /// <response code="200">Returns the author</response>
        /// <response code="404">If the author is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _mediator.Send(new GetAuthorByIdQuery { Id = id });
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Create a new author
        /// </summary>
        /// <param name="createAuthorDto">Author creation data</param>
        /// <returns>Created author</returns>
        /// <response code="201">Returns the newly created author</response>
        /// <response code="400">If the author data is invalid</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Create([FromBody] CreateAuthorDto createAuthorDto)
        {
            var validationResult = await _createValidator.ValidateAsync(createAuthorDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(validationResult.Errors.Select(e => e.ErrorMessage));
            }

            var command = new CreateAuthorCommand
            {
                Name = createAuthorDto.Name,
                Biography = createAuthorDto.Biography,
                BirthDate = createAuthorDto.BirthDate,
                Nationality = createAuthorDto.Nationality
            };

            var result = await _mediator.Send(command);
            
            if (result.Success)
                return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Update an existing author
        /// </summary>
        /// <param name="id">Author ID</param>
        /// <param name="updateAuthorDto">Author update data</param>
        /// <returns>Updated author</returns>
        /// <response code="200">Returns the updated author</response>
        /// <response code="400">If the author data is invalid</response>
        /// <response code="404">If the author is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAuthorDto updateAuthorDto)
        {
            var validationResult = await _updateValidator.ValidateAsync(updateAuthorDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(validationResult.Errors.Select(e => e.ErrorMessage));
            }

            var command = new UpdateAuthorCommand
            {
                Id = id,
                Name = updateAuthorDto.Name,
                Biography = updateAuthorDto.Biography,
                BirthDate = updateAuthorDto.BirthDate,
                Nationality = updateAuthorDto.Nationality
            };

            var result = await _mediator.Send(command);
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Delete an author
        /// </summary>
        /// <param name="id">Author ID</param>
        /// <returns>Deletion result</returns>
        /// <response code="200">If the author was deleted successfully</response>
        /// <response code="400">If the author cannot be deleted (has associated books)</response>
        /// <response code="404">If the author is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _mediator.Send(new DeleteAuthorCommand { Id = id });
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            if (result.Message.Contains("Cannot delete"))
                return BadRequest(result);
            
            return StatusCode(500, result);
        }
    }
}