# Gus AI — quiz-generator

This module handles the **quiz-generator** feature of the Gus AI assistant.

## Responsibilities
- Receives structured prompts from the backend GusService
- Returns AI-generated content via the Anthropic Claude API

## Integration
Called by: `backend/src/SKILLabUs.Infrastructure/ExternalServices/GusService.cs`
