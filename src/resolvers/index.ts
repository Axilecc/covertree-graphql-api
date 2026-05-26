import { Prisma } from "@prisma/client";
import { prisma, toGraphQLProperty } from "../db/client";
import {
  fetchWeatherForProperty,
  WeatherstackError,
} from "../services/weatherstack";
import { GraphQLJSON } from "../schema/typeDefs";
import { GraphQLDateTime } from "graphql-scalars";

export type PropertyFilterInput = {
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
};

export type SortOrder = "ASC" | "DESC";

export type CreatePropertyInput = {
  city: string;
  street: string;
  state: string;
  zipCode: string;
};

const STATE_PATTERN = /^[A-Za-z]{2}$/;
const ZIP_CODE_PATTERN = /^\d{5}$/;

function validateCreatePropertyInput(input: CreatePropertyInput): void {
  const { city, street, state, zipCode } = input;

  if (!city.trim()) {
    throw new Error("city is required");
  }
  if (!street.trim()) {
    throw new Error("street is required");
  }
  if (!STATE_PATTERN.test(state)) {
    throw new Error("state must be a 2-letter US state abbreviation (e.g. AZ)");
  }
  if (!ZIP_CODE_PATTERN.test(zipCode)) {
    throw new Error("zipCode must be a 5-digit US zip code");
  }
}

function buildWhereClause(
  filter?: PropertyFilterInput | null
): Prisma.PropertyWhereInput {
  if (!filter) {
    return {};
  }

  const where: Prisma.PropertyWhereInput = {};

  if (filter.city) {
    where.city = filter.city;
  }
  if (filter.state) {
    where.state = filter.state.toUpperCase();
  }
  if (filter.zipCode) {
    where.zipCode = filter.zipCode;
  }

  return where;
}

export const resolvers = {
  DateTime: GraphQLDateTime,
  JSON: GraphQLJSON,

  Query: {
    properties: async (
      _: unknown,
      args: { filter?: PropertyFilterInput | null; sortOrder?: SortOrder }
    ) => {
      const sortOrder = args.sortOrder ?? "DESC";
      const properties = await prisma.property.findMany({
        where: buildWhereClause(args.filter),
        orderBy: { createdAt: sortOrder.toLowerCase() as "asc" | "desc" },
      });

      return properties.map(toGraphQLProperty);
    },

    property: async (_: unknown, args: { id: string }) => {
      const property = await prisma.property.findUnique({
        where: { id: args.id },
      });

      return property ? toGraphQLProperty(property) : null;
    },
  },

  Mutation: {
    createProperty: async (
      _: unknown,
      args: { input: CreatePropertyInput }
    ) => {
      const input = {
        city: args.input.city.trim(),
        street: args.input.street.trim(),
        state: args.input.state.trim().toUpperCase(),
        zipCode: args.input.zipCode.trim(),
      };

      validateCreatePropertyInput(input);

      let weather;
      try {
        weather = await fetchWeatherForProperty(
          input.street,
          input.city,
          input.state,
          input.zipCode
        );
      } catch (error) {
        if (error instanceof WeatherstackError) {
          throw error;
        }
        throw new Error("Failed to fetch weather data for the property location");
      }

      const property = await prisma.property.create({
        data: {
          city: input.city,
          street: input.street,
          state: input.state,
          zipCode: input.zipCode,
          lat: weather.lat,
          long: weather.long,
          weatherData: JSON.stringify(weather.current),
        },
      });

      return toGraphQLProperty(property);
    },

    deleteProperty: async (_: unknown, args: { id: string }) => {
      try {
        await prisma.property.delete({ where: { id: args.id } });
        return true;
      } catch {
        return false;
      }
    },
  },
};
