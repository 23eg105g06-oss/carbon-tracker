package com.example.carbontracker.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.carbontracker.dto.AuthRequest;
import com.example.carbontracker.dto.AuthResponse;
import com.example.carbontracker.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody AuthRequest request) {
        return authService.signup(request.username(), request.password())
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(new AuthResponse(null, user.getUsername())))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest request) {
        return authService.login(request.username(), request.password())
                .<ResponseEntity<?>>map(token -> ResponseEntity.ok(new AuthResponse(token, request.username())))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials"));
    }
}
