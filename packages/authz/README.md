# @repo/authz

Shared roles and CASL ability rules for the server and the web app.

`defineAbility` is the single place that answers “may they do this?”. The Nest server wraps it in `AbilityFactory` and enforces it on routes and use cases. The web app uses the same rules for UI only — the API remains the authority.
