package hu.unideb.inf.restaurant_manager.config;

import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final UserRepository userRepository;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) {
        String admin = Role.ADMIN.toString();
        String guest = Role.GUEST.toString();
        String waiter = Role.WAITER.toString();
        String cook = Role.COOK.toString();

        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .headers(headers -> headers.frameOptions(HeadersConfigurer.FrameOptionsConfig::sameOrigin))
                .securityContext(sc -> sc.requireExplicitSave(false))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/h2-console/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/user/register", "/api/user/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/menu/**").permitAll()
                        .requestMatchers("/api/menu/**").hasRole(admin)

                        .requestMatchers(HttpMethod.POST, "/api/order").hasAnyRole(guest, waiter, admin)
                        .requestMatchers(HttpMethod.PUT, "/api/order/*").hasAnyRole(guest, waiter, admin)
                        .requestMatchers(HttpMethod.DELETE, "/api/order/*").hasAnyRole(guest, waiter, admin)
                        .requestMatchers(HttpMethod.GET, "/api/order/all").hasAnyRole(waiter, cook, admin)
                        .requestMatchers(HttpMethod.GET, "/api/order/kitchen").hasAnyRole(cook, admin)
                        .requestMatchers(HttpMethod.GET, "/api/order/table/*").hasAnyRole(waiter, cook, admin)
                        .requestMatchers(HttpMethod.PATCH, "/api/order/*/status").hasAnyRole(waiter, cook, admin)
                        .requestMatchers(HttpMethod.GET, "/api/order/**").hasAnyRole(guest, waiter, cook, admin)

                        .requestMatchers(HttpMethod.GET, "/api/table/**").hasAnyRole(guest, waiter, cook, admin)
                        .requestMatchers(HttpMethod.POST, "/api/table/*/select", "/api/table/*/free").hasAnyRole(guest, waiter, admin)
                        .requestMatchers("/api/table/**").hasRole(admin)

                        .requestMatchers(HttpMethod.GET, "/api/user/all").hasRole(admin)
                        .requestMatchers(HttpMethod.PUT, "/api/user/*/admin").hasRole(admin)
                        .requestMatchers(HttpMethod.PATCH, "/api/user/*/role").hasRole(admin)
                        .requestMatchers(HttpMethod.DELETE, "/api/user/*").hasRole(admin)
                        .requestMatchers("/api/user/**").hasAnyRole(guest, waiter, cook, admin)
                        .anyRequest().authenticated()
                )
                .httpBasic(basic -> basic.authenticationEntryPoint(
                        (request, response, authException) ->
                                response.sendError(jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized")
                ));
        return http.build();
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:3000"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "X-Requested-With"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

}