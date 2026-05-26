import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export type PropertyRecord = {
  id: string;
  city: string;
  street: string;
  state: string;
  zipCode: string;
  lat: number;
  long: number;
  weatherData: string;
  createdAt: Date;
};

export function toGraphQLProperty(property: PropertyRecord) {
  return {
    ...property,
    weatherData: JSON.parse(property.weatherData),
  };
}
