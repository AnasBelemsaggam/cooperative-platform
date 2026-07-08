# Architecture

## Frontend request flow

`app route -> feature component -> API client -> PHP API`

Route files compose screens. Business UI belongs in `features/<module>`. Shared visual primitives belong in `components/ui`. HTTP access goes through `lib/api`.

## Backend request flow

`public/index.php -> Router -> Middleware -> Controller -> Service -> Repository -> Model -> JSON View`

- Controllers translate HTTP input and output.
- Services contain use-case and business rules.
- Repositories own persistence queries.
- Models represent domain data.
- Views serialize API responses.
- Core contains framework-level infrastructure only.

## Dependency rule

Higher-level domain code may depend on shared infrastructure abstractions. Core infrastructure must not depend on individual business modules.

