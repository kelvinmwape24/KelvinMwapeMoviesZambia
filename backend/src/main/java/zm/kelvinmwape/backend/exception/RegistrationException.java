package zm.kelvinmwape.backend.exception;

/**
 * Thrown when a registration request cannot be fulfilled for a business reason
 * (duplicate email/username, passwords do not match). The API layer maps this
 * to HTTP 409 or 400 depending on the cause.
 */
public class RegistrationException extends RuntimeException {

    public RegistrationException(String message) {
        super(message);
    }
}
