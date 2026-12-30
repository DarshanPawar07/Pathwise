FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source

COPY src/SKILLabUs.API/SKILLabUs.API.csproj src/SKILLabUs.API/
COPY src/SKILLabUs.Application/SKILLabUs.Application.csproj src/SKILLabUs.Application/
COPY src/SKILLabUs.Domain/SKILLabUs.Domain.csproj src/SKILLabUs.Domain/
COPY src/SKILLabUs.Infrastructure/SKILLabUs.Infrastructure.csproj src/SKILLabUs.Infrastructure/
COPY src/SKILLabUs.Persistence/SKILLabUs.Persistence.csproj src/SKILLabUs.Persistence/
RUN dotnet restore src/SKILLabUs.API/SKILLabUs.API.csproj

COPY src/ src/
RUN dotnet publish src/SKILLabUs.API/SKILLabUs.API.csproj -c Release --no-restore -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "SKILLabUs.API.dll"]
