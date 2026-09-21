export class DatabaseUnavailableError extends Error {
  public constructor() {
    super('Database is unavailable.');
    this.name = 'DatabaseUnavailableError';
  }
}
