
package hydroassist_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@ComponentScan("hydroassist_backend")
@SpringBootApplication
public class HydroassistBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(HydroassistBackendApplication.class, args);
    }
}