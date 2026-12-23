# Login API: request, response and scenarios

The original request leaves the contract open. The values below are the choices made here; status codes and field names should be confirmed with the API's owner.

## Request

```http
POST https://someUrl/login HTTP/1.1
Content-Type: application/json
Accept: application/json

{
  "name": "some name",
  "pass": "password"
}
```

- **POST**, because credentials belong in the body. In a GET they would end up in URLs, logs and history.
- **https**, because the password is sent in plain text inside the body.
- JSON needs straight quotes (`"`). Curly quotes (`“ ”`) make the body invalid.

## Response

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{
  "token": "<access token>",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

## Scenarios

All are automated in `tests/api/login.spec.ts`.

| ID | Scenario | Expected |
|---|---|---|
| API-01 | Valid name and password | 200, token returned, response not cacheable |
| API-02 | Wrong password | 401, no token |
| API-03 | Unknown user | Same status and body as API-02, so accounts cannot be discovered |
| API-04 | Name missing; pass missing; both empty; wrong data type | 400 for each |
| API-05 | Malformed JSON | 400 |
| API-06 | Body is not JSON | 415 |
| API-07 | GET instead of POST | 405 with an `Allow: POST` header |
| API-08 | SQL injection in both fields | 401, login not bypassed |
| API-09 | Six wrong attempts in a row | 429 with `Retry-After` on the sixth |

Not automated, because they need a real deployment: plain `http` is refused or redirected, the token works on a protected endpoint and stops working after it expires, and response time under load.
