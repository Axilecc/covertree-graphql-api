import { GraphQLJSON } from "graphql-scalars";

export const typeDefs = `#graphql
  scalar DateTime
  scalar JSON

  type Property {
    id: ID!
    city: String!
    street: String!
    state: String!
    zipCode: String!
    weatherData: JSON!
    lat: Float!
    long: Float!
    createdAt: DateTime!
  }

  input PropertyFilterInput {
    city: String
    state: String
    zipCode: String
  }

  enum SortOrder {
    ASC
    DESC
  }

  type Query {
    properties(filter: PropertyFilterInput, sortOrder: SortOrder = DESC): [Property!]!
    property(id: ID!): Property
  }

  input CreatePropertyInput {
    city: String!
    street: String!
    state: String!
    zipCode: String!
  }

  type Mutation {
    createProperty(input: CreatePropertyInput!): Property!
    deleteProperty(id: ID!): Boolean!
  }
`;

export { GraphQLJSON };
