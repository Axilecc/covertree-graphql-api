# Covertree Property API

A GraphQL API for managing US property records. When a property is created, the server calls the [Weatherstack API](https://weatherstack.com/) to fetch current weather and coordinates for the location.

## Tech Stack

- **Node.js / TypeScript**
- **Apollo Server 4** — GraphQL API
- **Prisma + SQLite** — persistence (zero external DB setup)
- **Weatherstack** — weather and geolocation on property creation only

## Prerequisites

- Node.js 18+
- A free [Weatherstack API key](https://weatherstack.com/signup/free)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set your Weatherstack API key:

   ```
   WEATHERSTACK_API_KEY=your_actual_api_key
   ```

3. **Initialize the database**

   ```bash
   npm run db:push
   ```

4. **Start the server**

   ```bash
   # Development (with hot reload)
   npm run dev

   # Production
   npm run build && npm start
   ```

The GraphQL endpoint runs at **http://localhost:4000/** (Apollo Sandbox is available in the browser).

## GraphQL API

### Queries

**List all properties** (with optional filter and sort):

```graphql
query {
  properties(
    filter: { city: "Fountain Hills", state: "AZ", zipCode: "85268" }
    sortOrder: DESC
  ) {
    id
    city
    street
    state
    zipCode
    lat
    long
    weatherData
    createdAt
  }
}
```

**Get a single property:**

```graphql
query {
  property(id: "PROPERTY_ID") {
    id
    city
    street
    state
    zipCode
    lat
    long
    weatherData
    createdAt
  }
}
```

### Mutations

**Create a property** (triggers Weatherstack API call):

```graphql
mutation {
  createProperty(
    input: {
      city: "Fountain Hills"
      street: "15528 E Golden Eagle Blvd"
      state: "AZ"
      zipCode: "85268"
    }
  ) {
    id
    city
    street
    state
    zipCode
    lat
    long
    weatherData
    createdAt
  }
}
```

**Delete a property:**

```graphql
mutation {
  deleteProperty(id: "PROPERTY_ID")
}
```

## User Stories Implemented

| # | Story | Status |
|---|-------|--------|
| 1 | Query all properties | ✅ |
| 2 | Sort properties by creation date | ✅ |
| 3 | Filter by city, zip code, and state | ✅ |
| 4 | Query details of any property | ✅ |
| 5 | Add a new property (US only) | ✅ |
| 6 | Delete any property | ✅ |
| 7 | Property fields (id, city, street, state, zipCode, weatherData, lat, long) | ✅ |

## Project Structure

```
src/
├── index.ts              # Server entry point
├── db/client.ts          # Prisma client & helpers
├── schema/typeDefs.ts    # GraphQL schema
├── resolvers/index.ts    # Query & mutation resolvers
└── services/weatherstack.ts  # Weatherstack API integration
prisma/
└── schema.prisma         # Database schema
```

## Notes

- Weatherstack is called **only** during `createProperty` — not on reads.
- `weatherData` stores the `current` object from the Weatherstack response.
- `lat` and `long` come from the `location` object in the same response.
- State must be a 2-letter abbreviation; zip code must be 5 digits.
- Sample addresses for testing can be found on [Zillow](https://www.zillow.com/).
