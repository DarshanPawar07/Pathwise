# Pathwise architecture

The canonical suite is Backend/SKILLabUs.sln. It loads five SDK projects from Backend/src. Existing duplicate source trees are historical inputs and remain outside the solution. CI and the API Dockerfile build the canonical graph.

```mermaid
flowchart LR
    browser["React SPA"]
    proxy["Vite or nginx"]
    api["ASP.NET Core controllers and middleware"]
    auth["Application authentication service"]
    infra["JWT and BCrypt"]
    db["EF Core and PostgreSQL"]
    storage["Private lesson storage"]
    browser --> proxy --> api
    api --> auth --> infra
    auth --> db
    api --> db
    api --> storage
```

- Public catalog queries enforce publication. Instructor course maintenance uses owned resources and separate routes. The lesson material API checks identity, ownership or the learner’s published enrollment before streaming an attachment. Legacy local material URLs remain readable via the protected handler.
- The browser keeps access tokens in memory. Refresh uses a same-site HttpOnly cookie and a custom request header. The replacement token digest is stored on the user and updated atomically. JWT account status, role and account version are checked on authenticated requests. A single refresh slot per account means a new login can supersede the previous refresh session. Logout clears the refresh session and the browser token. Previously issued access JWTs may remain valid until expiry unless an account version changes.
- Course progress writes serialize per enrollment and use a composite completion key. Dashboard and analytics queries read PostgreSQL. Older aggregate-only progress is preserved as an aggregate and does not generate individual completion records.
- Health endpoints report process liveness and database connectivity. The default auth rate limiter is process-local. Multi-instance production hosting needs shared limiting and trusted proxy configuration for client IP and scheme.

Future architecture for billing, AI, workers and code execution is documented in the [implementation plan](IMPLEMENTATION_PLAN.md). See [implementation status](IMPLEMENTATION_PROGRESS.md) for delivery.

