# Product CRUD API

A small REST API built with Node.js and Express.js. Products are stored in an in-memory Map. Data is lost when the server stops or restarts; no database is required.

## Requirements

- Node.js 18 or later (includes npm)

## Setup

```bash
npm install
npm start
```

The API runs at http://localhost:3000. Set the `PORT` environment variable to use another port. For development with automatic restarts, run `npm run dev` (Node.js 18+).

## Endpoints

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | /products | Create a product | 201 |
| GET | /products | List all products | 200 |
| GET | /products/:id | Get one product | 200 |
| PUT | /products/:id | Replace a product | 200 |
| PATCH | /products/:id | Partially update a product | 200 |
| DELETE | /products/:id | Delete a product | 204 |

### Product fields

- `id`: server-generated UUID (read-only)
- `name`: required non-empty string
- `price`: required non-negative number
- `description`: optional string (defaults to an empty string)

PUT requires name and price; omitted description is reset to an empty string. PATCH accepts one or more of the editable fields. Unknown fields are rejected. Invalid requests return 400; missing products return 404. DELETE returns no response body on success.

## Try it

Create a product (use the returned `id` in subsequent requests):

```bash
curl -X POST http://localhost:3000/products -H "Content-Type: application/json" -d '{"name":"Laptop","price":450000,"description":"14-inch laptop"}'
```

List products:

```bash
curl http://localhost:3000/products
```

Replace `PRODUCT_ID` with the returned UUID:

```bash
curl http://localhost:3000/products/PRODUCT_ID
curl -X PUT http://localhost:3000/products/PRODUCT_ID -H "Content-Type: application/json" -d '{"name":"Laptop Pro","price":480000,"description":"Updated model"}'
curl -X PATCH http://localhost:3000/products/PRODUCT_ID -H "Content-Type: application/json" -d '{"price":490000}'
curl -X DELETE http://localhost:3000/products/PRODUCT_ID
```

On Windows PowerShell, use `curl.exe` or use Postman to send the same requests with a JSON body.

## Tests

```bash
npm test
```

The automated tests cover the CRUD lifecycle, validation, missing products and malformed JSON. Tests use an isolated server on an available port.

## Structure

```text
product-crud-api/
├── src/
│   ├── app.js
│   └── server.js
├── test/
│   └── api.test.js
├── .gitignore
├── package.json
└── README.md
```

## Git submission

Create an empty repository on GitHub, then run the following from this project folder (replace the URL with your repository URL):

```bash
git init
git add .
git commit -m "Implement Express product CRUD API"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Submit the repository URL through the Google Form provided in the assignment. Do not commit `node_modules` or secrets.
