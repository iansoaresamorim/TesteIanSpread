using MediatR;
using Microsoft.AspNetCore.Mvc;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Genres.Commands;
using TesteIan.Application.Features.Genres.Queries;
using TesteIan.Application.Validators;
using FluentValidation;

namespace TesteIan.Controllers.V1
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    [Produces("application/json")]
    public class GenresController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IValidator<CreateGenreDto> _createValidator;
        private readonly IValidator<UpdateGenreDto> _updateValidator;

        public GenresController(
            IMediator mediator, 
            IValidator<CreateGenreDto> createValidator,
            IValidator<UpdateGenreDto> updateValidator)
        {
            _mediator = mediator;
            _createValidator = createValidator;
            _updateValidator = updateValidator;
        }

        /// <summary>
        /// Get all genres
        /// </summary>
        /// <returns>List of all genres</returns>
        /// <response code="200">Returns the list of genres</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _mediator.Send(new GetAllGenresQuery());
            
            if (result.Success)
                return Ok(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Get genres with pagination
        /// </summary>
        /// <param name="page">Page number (default: 1)</param>
        /// <param name="pageSize">Page size (default: 10)</param>
        /// <param name="searchTerm">Search term for filtering</param>
        /// <returns>Paginated list of genres</returns>
        /// <response code="200">Returns the paginated list of genres</response>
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

            var query = new GetGenresPaginatedQuery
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
        /// Get a specific genre by ID
        /// </summary>
        /// <param name="id">Genre ID</param>
        /// <returns>Genre details</returns>
        /// <response code="200">Returns the genre</response>
        /// <response code="404">If the genre is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpGet("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _mediator.Send(new GetGenreByIdQuery { Id = id });
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Create a new genre
        /// </summary>
        /// <param name="createGenreDto">Genre creation data</param>
        /// <returns>Created genre</returns>
        /// <response code="201">Returns the newly created genre</response>
        /// <response code="400">If the genre data is invalid</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Create([FromBody] CreateGenreDto createGenreDto)
        {
            var validationResult = await _createValidator.ValidateAsync(createGenreDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(validationResult.Errors.Select(e => e.ErrorMessage));
            }

            var command = new CreateGenreCommand
            {
                Name = createGenreDto.Name,
                Description = createGenreDto.Description
            };

            var result = await _mediator.Send(command);
            
            if (result.Success)
                return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
            
            if (result.Message.Contains("already exists"))
                return BadRequest(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Update an existing genre
        /// </summary>
        /// <param name="id">Genre ID</param>
        /// <param name="updateGenreDto">Genre update data</param>
        /// <returns>Updated genre</returns>
        /// <response code="200">Returns the updated genre</response>
        /// <response code="400">If the genre data is invalid</response>
        /// <response code="404">If the genre is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateGenreDto updateGenreDto)
        {
            var validationResult = await _updateValidator.ValidateAsync(updateGenreDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(validationResult.Errors.Select(e => e.ErrorMessage));
            }

            var command = new UpdateGenreCommand
            {
                Id = id,
                Name = updateGenreDto.Name,
                Description = updateGenreDto.Description
            };

            var result = await _mediator.Send(command);
            
            if (result.Success)
                return Ok(result);
            
            if (result.Message.Contains("not found"))
                return NotFound(result);
            
            if (result.Message.Contains("already exists"))
                return BadRequest(result);
            
            return StatusCode(500, result);
        }

        /// <summary>
        /// Delete a genre
        /// </summary>
        /// <param name="id">Genre ID</param>
        /// <returns>Deletion result</returns>
        /// <response code="200">If the genre was deleted successfully</response>
        /// <response code="400">If the genre cannot be deleted (has associated books)</response>
        /// <response code="404">If the genre is not found</response>
        /// <response code="500">If there was an internal server error</response>
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _mediator.Send(new DeleteGenreCommand { Id = id });
            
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