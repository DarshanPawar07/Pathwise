// sections/s3-application.js — Application Layer
const { h1, h2, body, codeBlock, br } = require('../shared/builders');

const RESULT = `public class Result<T>
{
    public bool    IsSuccess { get; }
    public T?      Value     { get; }
    public string? Error     { get; }

    private Result(T? value, bool isSuccess, string? error)
    { Value = value; IsSuccess = isSuccess; Error = error; }

    public static Result<T> Success(T value) => new(value, true, null);
    public static Result<T> Failure(string error) => new(default, false, error);
}

public class PagedResult<T>
{
    public IEnumerable<T> Items      { get; set; } = [];
    public int            TotalCount { get; set; }
    public int            Page       { get; set; }
    public int            PageSize   { get; set; }
    public int            TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
    public bool           HasNext    => Page < TotalPages;
    public bool           HasPrev    => Page > 1;
}`;

const MAPPING = `public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Auth
        CreateMap<RegisterRequestDto, User>()
            .ForMember(d => d.PasswordHash, opt => opt.Ignore())
            .ForMember(d => d.Status,       opt => opt.MapFrom(_ => UserStatus.Active));

        // Users
        CreateMap<User, UserResponseDto>()
            .ForMember(d => d.FullName, opt => opt.MapFrom(s => s.FullName))
            .ForMember(d => d.RoleName, opt => opt.MapFrom(s => s.Role.RoleName));

        // Courses
        CreateMap<Course,  CourseResponseDto>();
        CreateMap<CreateCourseDto, Course>();
        CreateMap<UpdateCourseDto, Course>()
            .ForAllMembers(opt => opt.Condition((_, _, v) => v != null));

        // Lessons
        CreateMap<Lesson, LessonResponseDto>();
        CreateMap<CreateLessonDto, Lesson>();

        // Quizzes
        CreateMap<Quiz, QuizResponseDto>();
        CreateMap<Question, QuestionResponseDto>();
        CreateMap<Answer, AnswerResponseDto>()
            .ForMember(d => d.IsCorrect, opt => opt.Ignore()); // hide from students

        // Progress
        CreateMap<Progress, ProgressResponseDto>();
        CreateMap<QuizAttempt, QuizAttemptResponseDto>();
    }
}`;

const REGISTER_CMD = `// RegisterCommand.cs
public record RegisterCommand(RegisterRequestDto Dto) : IRequest<Result<AuthResponseDto>>;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result<AuthResponseDto>>
{
    private readonly IUnitOfWork _uow;
    private readonly IPasswordHasher _hasher;
    private readonly IJwtService _jwt;
    private readonly IMapper _mapper;

    public RegisterCommandHandler(IUnitOfWork uow, IPasswordHasher hasher,
                                   IJwtService jwt, IMapper mapper)
    { _uow = uow; _hasher = hasher; _jwt = jwt; _mapper = mapper; }

    public async Task<Result<AuthResponseDto>> Handle(
        RegisterCommand request, CancellationToken ct)
    {
        var dto = request.Dto;

        if (await _uow.Users.EmailExistsAsync(dto.Email, ct))
            return Result<AuthResponseDto>.Failure("Email is already registered.");

        var studentRole = await _uow.Users.GetRoleByNameAsync("Student", ct)
            ?? throw new NotFoundException("Default role 'Student' not found.");

        var user = _mapper.Map<User>(dto);
        user.PasswordHash = _hasher.Hash(dto.Password);
        user.RoleId = studentRole.Id;

        await _uow.Users.AddAsync(user, ct);
        await _uow.SaveChangesAsync(ct);

        var accessToken  = _jwt.GenerateAccessToken(user);
        var refreshToken = _jwt.GenerateRefreshToken();

        user.RefreshTokens.Add(new RefreshToken
        {
            Token = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            CreatedAt = DateTime.UtcNow,
        });
        await _uow.SaveChangesAsync(ct);

        return Result<AuthResponseDto>.Success(new AuthResponseDto
        {
            AccessToken  = accessToken,
            RefreshToken = refreshToken,
            ExpiresIn    = 3600,
            User         = _mapper.Map<UserResponseDto>(user),
        });
    }
}`;

const VALIDATORS = `// RegisterValidator.cs
public class RegisterValidator : AbstractValidator<RegisterRequestDto>
{
    public RegisterValidator()
    {
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.LastName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(255);
        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .Matches(@"[A-Z]").WithMessage("Must contain uppercase letter.")
            .Matches(@"[a-z]").WithMessage("Must contain lowercase letter.")
            .Matches(@"[0-9]").WithMessage("Must contain a digit.")
            .Matches(@"[^a-zA-Z0-9]").WithMessage("Must contain special character.");
        RuleFor(x => x.ConfirmPassword)
            .Equal(x => x.Password).WithMessage("Passwords do not match.");
    }
}

// CreateCourseValidator.cs
public class CreateCourseValidator : AbstractValidator<CreateCourseDto>
{
    public CreateCourseValidator()
    {
        RuleFor(x => x.CourseTitle).NotEmpty().MaximumLength(255);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(100);
        RuleFor(x => x.DifficultyLevel)
            .IsInEnum().WithMessage("Invalid difficulty level.");
    }
}

// SubmitQuizValidator.cs
public class SubmitQuizValidator : AbstractValidator<SubmitQuizAttemptDto>
{
    public SubmitQuizValidator()
    {
        RuleFor(x => x.QuizId).GreaterThan(0);
        RuleFor(x => x.Answers).NotEmpty()
            .WithMessage("At least one answer must be provided.");
        RuleForEach(x => x.Answers).ChildRules(a =>
        {
            a.RuleFor(x => x.QuestionId).GreaterThan(0);
            a.RuleFor(x => x.SelectedAnswerIds).NotEmpty();
        });
    }
}`;

const DTOS = `// Auth DTOs
public record RegisterRequestDto(
    string FirstName, string LastName,
    string Email, string Password, string ConfirmPassword);

public record LoginRequestDto(string Email, string Password);

public record AuthResponseDto
{
    public string          AccessToken  { get; set; } = string.Empty;
    public string          RefreshToken { get; set; } = string.Empty;
    public int             ExpiresIn    { get; set; }
    public UserResponseDto User         { get; set; } = null!;
}

// User DTOs
public record UserResponseDto(
    int Id, string FullName, string Email,
    string RoleName, string Status, DateTime CreatedAt);

public record UpdateProfileDto(
    string? FirstName, string? LastName, string? Email);

// Course DTOs
public record CreateCourseDto(
    string CourseTitle, string? Description,
    string Category, DifficultyLevel DifficultyLevel);

public record CourseResponseDto(
    int Id, string CourseTitle, string Category,
    DifficultyLevel DifficultyLevel, bool IsPublished,
    string InstructorName, int TotalLessons, DateTime CreatedAt);

// Quiz DTOs
public record SubmitQuizAttemptDto(
    int QuizId, IList<AnswerSubmissionDto> Answers, int TimeSpentSeconds);

public record AnswerSubmissionDto(int QuestionId, IList<int> SelectedAnswerIds);

public record QuizAttemptResponseDto(
    int Id, int QuizId, decimal Score, bool IsPassed, DateTime AttemptDate);

// Progress DTOs
public record ProgressResponseDto(
    int UserId, int LessonId, decimal CompletionPercentage, DateTime LastAccessed);

public record CourseProgressResponseDto(
    int CourseId, string CourseTitle,
    int TotalLessons, int CompletedLessons,
    decimal ProgressPercentage);`;

const APP_DI = `public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(
        this IServiceCollection services)
    {
        services.AddMediatR(cfg =>
            cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));
        services.AddAutoMapper(Assembly.GetExecutingAssembly());
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        services.AddTransient(typeof(IPipelineBehavior<,>),
            typeof(ValidationPipelineBehavior<,>));
        return services;
    }
}`;

function s3() {
  return [
    h1('3. Application Layer'),
    h2('3.1 Common Models (Result, PagedResult)'),
    codeBlock(RESULT),
    h2('3.2 AutoMapper Profile'),
    codeBlock(MAPPING),
    h2('3.3 CQRS — Register Command (Example)'),
    body('MediatR is used for all Commands and Queries. Each feature folder contains Commands/, Queries/, DTOs/, and Validators/. Below is the full Register command as a representative example of the CQRS pattern used throughout.'),
    codeBlock(REGISTER_CMD),
    h2('3.4 FluentValidation Validators'),
    codeBlock(VALIDATORS),
    h2('3.5 Data Transfer Objects (DTOs)'),
    codeBlock(DTOS),
    h2('3.6 Application Layer DI Registration'),
    codeBlock(APP_DI),
    br(),
  ];
}

module.exports = { s3 };
