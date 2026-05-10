# Profile App Backend Agent Guide

Use this guide when building or changing the ASP.NET Core backend API for this profile application. The frontend in this repo expects profile, auth, and child collection request shapes that mirror the schema below.

## Architecture

Use Clean Architecture with these boundaries:

- `Domain`: entities, value rules, domain constants, and domain exceptions only. No EF Core, ASP.NET Core, Identity, HTTP, or infrastructure dependencies.
- `Application`: use cases, commands, queries, DTOs, validators, interfaces, and mapping profiles. Depends on `Domain` only.
- `Infrastructure`: EF Core `DbContext`, entity configurations, repositories, Identity implementation, persistence services, file storage, email, and external integrations. Depends on `Application` and `Domain`.
- `Api`: controllers or minimal endpoints, auth setup, middleware, request/response wiring, Swagger, dependency injection, and HTTP concerns. Depends on `Application` and `Infrastructure`.

Do not put business rules in controllers. Controllers should authenticate, bind requests, call application services or MediatR handlers, and return mapped responses.

## Domain Model

All persisted profile entities inherit:

```csharp
public abstract class BaseEntity
{
    public Guid Id { get; set; }
    public DateTime Modified { get; set; }
    public Guid ModifiedBy { get; set; }
}
```

Prefer setting `Modified` and `ModifiedBy` in a save-change interceptor or `DbContext.SaveChangesAsync` override instead of relying on entity default values. Store UTC timestamps. Convert to local time only at the UI boundary if needed.

Entities:

- `Profile`: root aggregate for a user's public profile.
- `Skill`: child of `Profile`; fields `Name`, `Level`.
- `Experience`: child of `Profile`; fields `Company`, `Position`, `Description`, `StartDate`, `EndDate`, `IsCurrent`.
- `Project`: child of `Profile`; fields `Title`, `Description`, `TechStack`, `ProjectUrl`, `GithubUrl`.
- `Education`: child of `Profile`; fields `School`, `Degree`, `StartDate`, `EndDate`.
- `SocialLink`: child of `Profile`; fields `Platform`, `Url`.
- `Certification`: child of `Profile`; field `CredentialUrl`.

Relationship rules:

- `Profile` has many skills, experiences, projects, educations, social links, and certifications.
- Child rows must have a required `ProfileId`.
- Deleting a profile should delete its child rows.
- Child rows must not be updated through a different user's profile.
- `Profile.UserId` is the ASP.NET Identity user id owner. Treat it as the authorization boundary.

## ASP.NET Identity

Use ASP.NET Identity for authentication and user ownership.

- Keep Identity entities in `Infrastructure` unless the project already has a shared auth pattern.
- `Profile.UserId` should match the authenticated Identity user id claim.
- Do not accept trusted ownership from the client. If a request includes `userId`, validate it against the authenticated user or ignore it and use the current user id.
- Protect profile write endpoints with `[Authorize]`.
- Public read endpoints may be anonymous only if the product requires public profiles.
- `ModifiedBy` should be populated from the authenticated user. If your Identity key is string-based, add a consistent conversion strategy before assigning to `Guid ModifiedBy`, or change the audit field type in a deliberate migration.

## Application Use Cases

Implement use cases around the `Profile` aggregate:

- Register user.
- Login user.
- Get current user's profile.
- Get profile by id or user id.
- Create profile for current user.
- Update profile for current user, including child collections.
- Delete profile for current user.

For child collections, prefer updating through the profile aggregate in one application command:

- New child item: `Id == null` or empty.
- Existing child item: `Id` is provided and must belong to the same profile.
- Missing child item in update request: delete it only when the endpoint is documented as full replacement.

Use explicit commands and responses. Avoid exposing EF entities directly from the API.

## Request Contract

The frontend currently uses request DTOs equivalent to:

```csharp
public sealed record ProfileRequest(
    Guid? Id,
    string? UserId,
    string? FirstName,
    string? LastName,
    string? Headline,
    string? Summary,
    string? Location,
    string? Email,
    string? PhoneNumber,
    string? ResumeUrl,
    IReadOnlyList<SkillRequest>? Skills,
    IReadOnlyList<ExperienceRequest>? Experiences,
    IReadOnlyList<ProjectRequest>? Projects,
    IReadOnlyList<EducationRequest>? Educations,
    IReadOnlyList<SocialLinkRequest>? SocialLinks,
    IReadOnlyList<CertificationRequest>? Certifications);
```

Child request fields:

- `SkillRequest`: `Guid? Id`, `string? Name`, `int? Level`.
- `ExperienceRequest`: `Guid? Id`, `string? Company`, `string? Position`, `string? Description`, `DateTime StartDate`, `DateTime? EndDate`, `bool IsCurrent`.
- `ProjectRequest`: `Guid? Id`, `string? Title`, `string? Description`, `string? TechStack`, `string? ProjectUrl`, `string? GithubUrl`.
- `EducationRequest`: `Guid? Id`, `string? School`, `string? Degree`, `DateTime StartDate`, `DateTime? EndDate`.
- `SocialLinkRequest`: `Guid? Id`, `string? Platform`, `string? Url`.
- `CertificationRequest`: `Guid? Id`, `string? CredentialUrl`.
- `RegisterRequest`: `string? Email`, `string? Password`, `string? FirstName`, `string? LastName`.
- `LoginRequest`: `string? Email`, `string? Password`.

Responses should return non-null collections. Use empty arrays instead of `null`.

## Validation

Validate in `Application`, not only in the API layer.

- `FirstName`, `LastName`, and `Email` are required for profile creation.
- `Email` must be a valid email address.
- `Skill.Level` should use a documented range, preferably `0` to `100` unless the UI defines another scale.
- `StartDate` must be before or equal to `EndDate` when `EndDate` exists.
- `Experience.IsCurrent == true` should normally require `EndDate == null`.
- URLs should be valid absolute URLs when provided.
- Child item names and titles should be trimmed and length-limited.

## Persistence

Use EF Core configurations per entity in `Infrastructure/Persistence/Configurations`.

Recommended database constraints:

- Primary key on `Id` for every entity.
- Index `Profile.UserId`.
- Unique index on `Profile.UserId` if each Identity user can have only one profile.
- Index every child `ProfileId`.
- Required strings for domain-required fields.
- Reasonable max lengths for names, titles, URLs, email, phone, and descriptions.

Keep migrations intentional. Do not mix unrelated schema changes into profile feature migrations.

## API Shape

Recommended endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/profiles/me`
- `PUT /api/profiles/me`
- `DELETE /api/profiles/me`
- `GET /api/profiles/{id:guid}`

Return:

- `200 OK` for successful reads and updates.
- `201 Created` for profile creation.
- `204 No Content` for delete.
- `400 Bad Request` for validation failures.
- `401 Unauthorized` when no valid auth is present.
- `403 Forbidden` when the user is authenticated but does not own the profile.
- `404 Not Found` when the profile or child item does not exist.

Use a consistent error response format, preferably `ProblemDetails`.

## Implementation Standards

- Keep nullable API request fields separate from non-null domain properties.
- Trim incoming strings before persistence.
- Never trust client-supplied `Modified`, `ModifiedBy`, `ProfileId`, or `UserId` for ownership.
- Use async EF Core calls and pass `CancellationToken`.
- Avoid lazy-loading dependent behavior in API responses; project to DTOs with `Select` or use explicit includes.
- Add focused tests for authorization, ownership, validation, and child collection update behavior.

## Done Criteria

Backend changes are complete only when:

- The solution builds.
- EF mappings match the schema and relationships above.
- Auth-protected endpoints reject anonymous requests.
- A user cannot read or modify another user's private profile data.
- Profile create/update works with all child collections.
- Tests cover at least one happy path, one validation failure, and one ownership failure.
