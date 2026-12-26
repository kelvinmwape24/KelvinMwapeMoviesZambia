package zm.kelvinmwape.backend.exception;

/**
 * Thrown for any login failure — unknown user, wrong password, inactive account.
 * The message is intentionally identical in all cases to prevent account
 * enumeration by an attacker.
 */
public class InvalidCredentialsException extends RuntimeException {
    public InvalidCredentialsException() {
        super("Invalid username/email or password");
    }
}
