import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class BCryptGen {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println("admin123 hash: " + encoder.encode("admin123"));
        System.out.println("123456 hash: " + encoder.encode("123456"));
    }
}
