package com.example.carbontracker.service;

import com.example.carbontracker.model.AuthToken;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.repository.AuthTokenRepository;
import com.example.carbontracker.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AuthTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, AuthTokenRepository tokenRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<UserAccount> signup(String username, String password) {
        if (userRepository.findByUsername(username).isPresent()) {
            return Optional.empty();
        }

        UserAccount user = new UserAccount(username, passwordEncoder.encode(password));
        return Optional.of(userRepository.save(user));
    }

    public Optional<String> login(String username, String password) {
        Optional<UserAccount> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }

        UserAccount user = userOpt.get();
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            return Optional.empty();
        }

        AuthToken token = createToken(user);
        return Optional.of(token.getToken());
    }

    private AuthToken createToken(UserAccount user) {
        // Clean expired tokens regularly
        tokenRepository.deleteByExpiresAtBefore(Instant.now());

        String tokenValue = UUID.randomUUID().toString();
        Instant expiresAt = Instant.now().plus(30, ChronoUnit.DAYS);

        AuthToken token = new AuthToken(tokenValue, user, expiresAt);
        return tokenRepository.save(token);
    }

    public Optional<UserAccount> authenticate(String tokenValue) {
        if (tokenValue == null || tokenValue.isBlank()) {
            return Optional.empty();
        }

        Optional<AuthToken> tokenOpt = tokenRepository.findByToken(tokenValue);
        if (tokenOpt.isEmpty()) {
            return Optional.empty();
        }

        AuthToken token = tokenOpt.get();
        if (token.getExpiresAt().isBefore(Instant.now())) {
            tokenRepository.delete(token);
            return Optional.empty();
        }

        return Optional.of(token.getUser());
    }
}
