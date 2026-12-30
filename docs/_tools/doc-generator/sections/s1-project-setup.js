// sections/s1-project-setup.js — Project Setup & Solution Architecture
const { h1, h2, tbl, codeBlock, body, br } = require('../shared/builders');

const FOLDER_TREE = `SKILLabUs/
├── SKILLabUs.sln
├── .gitignore
├── README.md
├── docker-compose.yml
├── src/
│   ├── SKILLabUs.API/
│   │   ├── Controllers/
│   │   │   ├── AuthController.cs
│   │   │   ├── UsersController.cs
│   │   │   ├── CoursesController.cs
│   │   │   ├── LessonsController.cs
│   │   │   ├── QuizzesController.cs
│   │   │   └── ProgressController.cs
│   │   ├── Middleware/
│   │   │   ├── ExceptionHandlingMiddleware.cs
│   │   │   └── RequestLoggingMiddleware.cs
│   │   ├── Extensions/
│   │   │   ├── ServiceCollectionExtensions.cs
│   │   │   └── ApplicationBuilderExtensions.cs
│   │   ├── Filters/
│   │   │   └── ValidationFilter.cs
│   │   ├── appsettings.json
│   │   ├── appsettings.Development.json
│   │   └── Program.cs
│   ├── SKILLabUs.Application/
│   │   ├── Common/
│   │   │   ├── Interfaces/
│   │   │   │   ├── IUnitOfWork.cs
│   │   │   │   ├── IJwtService.cs
│   │   │   │   ├── IEmailService.cs
│   │   │   │   └── IFileStorageService.cs
│   │   │   ├── Models/
│   │   │   │   ├── Result.cs
│   │   │   │   ├── PagedResult.cs
│   │   │   │   └── ApiResponse.cs
│   │   │   └── Exceptions/
│   │   │       ├── NotFoundException.cs
│   │   │       ├── ValidationException.cs
│   │   │       └── UnauthorizedException.cs
│   │   ├── Features/
│   │   │   ├── Auth/
│   │   │   │   ├── Commands/
│   │   │   │   │   ├── RegisterCommand.cs
│   │   │   │   │   ├── LoginCommand.cs
│   │   │   │   │   └── RefreshTokenCommand.cs
│   │   │   │   ├── DTOs/
│   │   │   │   │   ├── RegisterRequestDto.cs
│   │   │   │   │   ├── LoginRequestDto.cs
│   │   │   │   │   └── AuthResponseDto.cs
│   │   │   │   └── Validators/
│   │   │   │       ├── RegisterValidator.cs
│   │   │   │       └── LoginValidator.cs
│   │   │   ├── Courses/
│   │   │   │   ├── Commands/
│   │   │   │   ├── Queries/
│   │   │   │   ├── DTOs/
│   │   │   │   └── Validators/
│   │   │   ├── Lessons/
│   │   │   ├── Quizzes/
│   │   │   └── Progress/
│   │   └── Mappings/
│   │       └── MappingProfile.cs
│   ├── SKILLabUs.Domain/
│   │   ├── Entities/
│   │   │   ├── User.cs
│   │   │   ├── Role.cs
│   │   │   ├── Course.cs
│   │   │   ├── Lesson.cs
│   │   │   ├── LessonMaterial.cs
│   │   │   ├── Quiz.cs
│   │   │   ├── Question.cs
│   │   │   ├── Answer.cs
│   │   │   ├── QuizAttempt.cs
│   │   │   ├── Enrollment.cs
│   │   │   ├── Progress.cs
│   │   │   ├── Certificate.cs
│   │   │   ├── SkillPath.cs
│   │   │   ├── SkillNode.cs
│   │   │   ├── RefreshToken.cs
│   │   │   ├── Recommendation.cs
│   │   │   └── Notification.cs
│   │   ├── Enums/
│   │   │   ├── UserStatus.cs
│   │   │   ├── DifficultyLevel.cs
│   │   │   ├── EnrollmentStatus.cs
│   │   │   ├── MaterialType.cs
│   │   │   ├── QuestionType.cs
│   │   │   └── SenderType.cs
│   │   ├── Interfaces/
│   │   │   ├── Repositories/
│   │   │   │   ├── IRepository.cs
│   │   │   │   ├── IUserRepository.cs
│   │   │   │   ├── ICourseRepository.cs
│   │   │   │   ├── ILessonRepository.cs
│   │   │   │   ├── IQuizRepository.cs
│   │   │   │   └── IProgressRepository.cs
│   │   │   └── Services/
│   │   │       └── IDomainService.cs
│   │   └── Common/
│   │       └── BaseEntity.cs
│   ├── SKILLabUs.Infrastructure/
│   │   ├── Authentication/
│   │   │   ├── JwtService.cs
│   │   │   └── PasswordHasher.cs
│   │   ├── ExternalServices/
│   │   │   ├── EmailService.cs
│   │   │   └── FileStorageService.cs
│   │   └── DependencyInjection.cs
│   └── SKILLabUs.Persistence/
│       ├── Context/
│       │   └── AppDbContext.cs
│       ├── Configurations/
│       │   ├── UserConfiguration.cs
│       │   ├── CourseConfiguration.cs
│       │   └── ...
│       ├── Repositories/
│       │   ├── Repository.cs
│       │   ├── UserRepository.cs
│       │   ├── CourseRepository.cs
│       │   └── ...
│       ├── UnitOfWork.cs
│       ├── Migrations/
│       └── DependencyInjection.cs
└── tests/
    ├── SKILLabUs.UnitTests/
    └── SKILLabUs.IntegrationTests/`;

const PROGRAM_CS = `using SKILLabUs.API.Extensions;
using SKILLabUs.API.Middleware;
using SKILLabUs.Application;
using SKILLabUs.Infrastructure;
using SKILLabUs.Persistence;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// Serilog
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File("logs/skillabus-.log", rollingInterval: RollingInterval.Day)
    .CreateLogger();
builder.Host.UseSerilog();

// Services
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddPersistenceServices(builder.Configuration);
builder.Services.AddApiServices(builder.Configuration);

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "SKILLabUs API v1");
        c.OAuthClientId("swagger-ui");
    });
}

app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseHttpsRedirection();
app.UseCors("SKILLabUsPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();`;

const APP_SETTINGS = `{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=skillabus;Username=postgres;Password=your_password"
  },
  "JwtSettings": {
    "Secret": "your-super-secret-key-min-32-chars-required",
    "Issuer": "SKILLabUs",
    "Audience": "SKILLabUs-Clients",
    "AccessTokenExpiryMinutes": 60,
    "RefreshTokenExpiryDays": 7
  },
  "Serilog": {
    "MinimumLevel": { "Default": "Information", "Override": { "Microsoft": "Warning" } }
  },
  "FileStorage": {
    "BasePath": "uploads",
    "MaxFileSizeMB": 50,
    "AllowedExtensions": [".pdf",".docx",".pptx",".jpg",".png",".mp4"]
  },
  "AllowedHosts": "*",
  "Cors": {
    "AllowedOrigins": ["http://localhost:3000","https://skillabus.app"]
  }
}`;

function s1() {
  return [
    h1('1. Project Setup & Solution Architecture'),
    h2('1.1 Technology Stack'),
    tbl([3000, 6360], [
      ['Component', 'Technology'],
      ['Framework', 'ASP.NET Core Web API (.NET 9)'],
      ['Database', 'PostgreSQL 16'],
      ['ORM', 'Entity Framework Core 9'],
      ['Authentication', 'JWT Bearer Tokens + Refresh Token Rotation'],
      ['Architecture', 'Clean Architecture (Domain / Application / Infrastructure / API)'],
      ['Pattern', 'Repository Pattern + Unit of Work + CQRS (MediatR)'],
      ['Mapping', 'AutoMapper 13'],
      ['Validation', 'FluentValidation 11'],
      ['Logging', 'Serilog (Console + File Sink)'],
      ['Documentation', 'Swagger / OpenAPI 3.0 (Swashbuckle)'],
      ['Hashing', 'BCrypt.Net-Next'],
      ['Containerization', 'Docker + docker-compose'],
    ]),
    h2('1.2 Solution Folder Structure'),
    codeBlock(FOLDER_TREE),
    h2('1.3 Layer Responsibilities & Dependency Flow'),
    body('Clean Architecture enforces a strict inward dependency rule: outer layers depend on inner layers; inner layers never depend on outer layers.'),
    tbl([2000, 7360], [
      ['Layer', 'Responsibilities'],
      ['SKILLabUs.Domain', 'Entities, Enums, Domain Interfaces, BaseEntity. Zero external dependencies.'],
      ['SKILLabUs.Application', 'DTOs, CQRS Commands/Queries, Validators, Application Interfaces, MappingProfile. References Domain only.'],
      ['SKILLabUs.Infrastructure', 'JWT Service, Password Hasher, Email/File services. References Application interfaces.'],
      ['SKILLabUs.Persistence', 'AppDbContext, EF Configurations, Repositories, UnitOfWork, Migrations. References Domain + Application.'],
      ['SKILLabUs.API', 'Controllers, Middleware, DI registration, Swagger, Program.cs. References all layers for wiring only.'],
    ]),
    h2('1.4 Program.cs Configuration'),
    codeBlock(PROGRAM_CS),
    h2('1.5 appsettings.json'),
    codeBlock(APP_SETTINGS),
    h2('1.6 GitHub Repository & Branching Strategy'),
    tbl([2000, 7360], [
      ['Branch', 'Purpose'],
      ['main', 'Production-ready code only. Protected — requires PR + review.'],
      ['develop', 'Integration branch for completed features.'],
      ['feature/AUTH-01-register', 'Feature branches: feature/<ticket>-<short-desc>'],
      ['bugfix/FIX-12-quiz-score', 'Bug fix branches.'],
      ['hotfix/HOTFIX-01-token-leak', 'Emergency production fixes.'],
      ['release/v1.0.0', 'Release preparation branch.'],
    ]),
    body('Commit convention: Conventional Commits (feat:, fix:, docs:, refactor:, test:, chore:). Example: feat(auth): implement JWT refresh token rotation'),
    br(),
  ];
}

module.exports = { s1 };
