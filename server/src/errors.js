export class ApiError extends Error {
  /** Associe un statut HTTP à un message que le middleware d’erreur peut transmettre au client. */
  constructor(status, message) {
    super(message); // Initialise error.message et conserve la trace d’appel fournie par Error.
    this.status = status; // errorHandler utilise ce code pour construire la réponse HTTP.
  }
}
