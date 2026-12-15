// Seuls les messages destinés au client passent par cette classe.
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
