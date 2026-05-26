import axios from "axios";

const WEATHERSTACK_BASE_URL = "https://api.weatherstack.com/current";

export type WeatherstackCurrent = {
  observation_time: string;
  temperature: number;
  weather_code: number;
  weather_icons: string[];
  weather_descriptions: string[];
  wind_speed: number;
  wind_degree: number;
  wind_dir: string;
  pressure: number;
  precip: number;
  humidity: number;
  cloudcover: number;
  feelslike: number;
  uv_index: number;
  visibility: number;
};

export type WeatherstackResponse = {
  request?: {
    type: string;
    query: string;
    language: string;
    unit: string;
  };
  location?: {
    name: string;
    country: string;
    region: string;
    lat: string;
    lon: string;
    timezone_id: string;
    localtime: string;
    localtime_epoch: number;
    utc_offset: string;
  };
  current?: WeatherstackCurrent;
  error?: {
    code: number;
    type: string;
    info: string;
  };
};

export type WeatherLocation = {
  lat: number;
  long: number;
  current: WeatherstackCurrent;
};

export class WeatherstackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WeatherstackError";
  }
}

function getApiKey(): string {
  const apiKey = process.env.WEATHERSTACK_API_KEY;
  if (!apiKey) {
    throw new WeatherstackError(
      "WEATHERSTACK_API_KEY environment variable is not set"
    );
  }
  return apiKey;
}

function buildLocationQuery(
  street: string,
  city: string,
  state: string,
  zipCode: string
): string {
  return `${street}, ${city}, ${state} ${zipCode}, United States`;
}

export async function fetchWeatherForProperty(
  street: string,
  city: string,
  state: string,
  zipCode: string
): Promise<WeatherLocation> {
  const accessKey = getApiKey();
  const query = buildLocationQuery(street, city, state, zipCode);

  const { data } = await axios.get<WeatherstackResponse>(WEATHERSTACK_BASE_URL, {
    params: {
      access_key: accessKey,
      query,
    },
    timeout: 10_000,
  });

  if (data.error) {
    throw new WeatherstackError(
      `Weatherstack API error: ${data.error.info} (code ${data.error.code})`
    );
  }

  if (!data.location || !data.current) {
    throw new WeatherstackError(
      "Weatherstack API returned an incomplete response for the given location"
    );
  }

  const lat = parseFloat(data.location.lat);
  const long = parseFloat(data.location.lon);

  if (Number.isNaN(lat) || Number.isNaN(long)) {
    throw new WeatherstackError(
      "Weatherstack API returned invalid coordinates for the given location"
    );
  }

  return {
    lat,
    long,
    current: data.current,
  };
}
