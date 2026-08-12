export class ProviderRequestError extends Error {
  readonly statusCode: number | null

  constructor(message: string, statusCode: number | null) {
    super(message)
    this.name = new.target.name
    this.statusCode = statusCode
  }
}
