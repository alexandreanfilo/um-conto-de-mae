export interface AppConfig {
  corsOrigins: string[];
  databaseUrl: string;
  elevenLabsApiKey?: string;
  jwtSecret: string;
  port: number;
  storageLocalPath: string;
}
