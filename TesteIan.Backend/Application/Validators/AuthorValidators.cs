using FluentValidation;
using TesteIan.Application.DTOs;

namespace TesteIan.Application.Validators
{
    public class CreateAuthorValidator : AbstractValidator<CreateAuthorDto>
    {
        public CreateAuthorValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Author name is required")
                .MaximumLength(100).WithMessage("Name must not exceed 100 characters");

            RuleFor(x => x.Biography)
                .MaximumLength(1000).WithMessage("Biography must not exceed 1000 characters");

            RuleFor(x => x.Nationality)
                .MaximumLength(100).WithMessage("Nationality must not exceed 100 characters");

            RuleFor(x => x.BirthDate)
                .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.Today)).WithMessage("Birth date cannot be in the future")
                .When(x => x.BirthDate.HasValue);
        }
    }

    public class UpdateAuthorValidator : AbstractValidator<UpdateAuthorDto>
    {
        public UpdateAuthorValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Author name is required")
                .MaximumLength(100).WithMessage("Name must not exceed 100 characters");

            RuleFor(x => x.Biography)
                .MaximumLength(1000).WithMessage("Biography must not exceed 1000 characters");

            RuleFor(x => x.Nationality)
                .MaximumLength(100).WithMessage("Nationality must not exceed 100 characters");

            RuleFor(x => x.BirthDate)
                .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.Today)).WithMessage("Birth date cannot be in the future")
                .When(x => x.BirthDate.HasValue);
        }
    }
}