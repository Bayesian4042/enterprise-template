# Exception handling

## Errors

An exception means something went wrong: bad input, a missing record, a lost database. Throwing stops the request where it is. Nest catches it and sends an HTTP response, so the app keeps running and the caller gets a clear answer.

- **Throw Nest's HTTP exceptions from use cases** — `NotFoundException`, `ForbiddenException`, `ConflictException`, `BadRequestException`. They are classes, so `throw new NotFoundException('User not found')`. The response is always `ErrorResponse`: `statusCode`, `message`, `requestId`, and `errors` (`path`, `message`) when validation failed.
- **Pick the status for the caller** — 400 bad input, 401 no session, 403 not allowed, 404 not found, 409 clashes with existing data. The message is safe to show a user: no SQL, no stack, nothing about records they can't see.
- **Domain code stays plain** — `domain/` never imports Nest. A business rule throws a subclass of `DomainError`. The use case catches it and throws the HTTP exception.
- **Input shape is already checked** — The global `ZodValidationPipe` rejects bad bodies, params and query with 400 before the controller runs.
- **Check constraints before writing** — Look for an existing email before creating a user and throw `ConflictException`. The unique index stays as the backstop: `PrismaExceptionFilter` answers a duplicate (P2002) or broken link (P2003) with 409, and a missing record (P2025) with 404.
- **Let unexpected errors through** — Don't catch a database or network error just to rethrow it. Nest answers 500 with a generic message and logs the error. A lost database also turns `GET /api/health/ready` to 503.
- **Catch only to act** — Retry, fall back, or turn it into a specific HTTP exception. Never swallow an error to make a request look successful.
- **One subclass per rule** — `class InvalidUserNameError extends DomainError` in `modules/users/exception`. The use case maps it, for example `throw new BadRequestException(error.message)`.
- **`shared/exception` owns the contract** — `ErrorResponse` is `error-response.interface.ts`. `GlobalExceptionFilter` maps every other error onto that shape, and hides unknown failures behind a 500. `PrismaExceptionFilter` in `shared/database/exception` maps Prisma codes onto the same shape. `ExceptionModule` registers both, the Prisma filter last so Nest checks it first.
- **Quote the request id** — Every response has an `x-request-id` header, and every log line for that request carries the same id.
