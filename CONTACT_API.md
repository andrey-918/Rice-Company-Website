# Contact form API contract

The frontend is ready to send the contact form, but the server endpoint is not
implemented yet. Until it is deployed, the form displays a delivery error and
does not report a successful submission.

## Request

- Method: `POST`
- Path: `${import.meta.env.BASE_URL}api/contact.php` (currently
  `/rice/api/contact.php` on the production URL)
- Content type: `application/json`
- Body:

```json
{
  "name": "Иван Иванов",
  "company": "ООО Пример",
  "department": "dealer",
  "phone": "+79000000000",
  "email": "ivan@example.ru",
  "comment": "Интересует оптовая поставка"
}
```

`company` and `comment` may be empty. `department` is one of `dealer` or
`company-details`. The browser validates the fields for usability; the PHP
endpoint must validate them again on the server.

On NIC.RU, place the PHP endpoint at `public/api/contact.php` before building
the site so Vite copies it into `dist/api/contact.php`.

## Responses

Return HTTP `200` with `{"ok":true}` only after the email has been accepted for
sending. The frontend shows success only for this response. For validation,
configuration, or mail errors, return a non-2xx status and a JSON error body.

Choose the recipient from a server-side mapping of `department` to the dealer
or company-details inbox. Never accept a recipient address from the request,
and keep Yandex SMTP credentials outside the public web root.
