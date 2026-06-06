package com.taskmanager.service;

import com.taskmanager.dto.request.LoginRequest;
import com.taskmanager.dto.request.SignupRequest;
import com.taskmanager.dto.response.AuthResponse;
import com.taskmanager.dto.response.UserResponse;
import com.taskmanager.entity.Organization;
import com.taskmanager.entity.Role;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ApiException;
import com.taskmanager.repository.OrganizationRepository;
import com.taskmanager.repository.RoleRepository;
import com.taskmanager.repository.UserRepository;
import com.taskmanager.security.JwtTokenProvider;
import com.taskmanager.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.SecureRandom;
import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RAND = new SecureRandom();

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw ApiException.conflict("Email already registered");
        }

        Organization org = null;
        boolean newOrgOwner = false;
        if (StringUtils.hasText(req.getOrganizationCode())) {
            org = organizationRepository.findByCode(req.getOrganizationCode().toUpperCase())
                    .orElseThrow(() -> ApiException.notFound("Organization code not found"));
        } else if (StringUtils.hasText(req.getOrganizationName())) {
            org = Organization.builder()
                    .name(req.getOrganizationName())
                    .code(generateUniqueOrgCode())
                    .build();
            org = organizationRepository.save(org);
            newOrgOwner = true;
        }

        Role userRole = roleRepository.findByName(Role.RoleName.ROLE_USER)
                .orElseThrow(() -> new IllegalStateException("ROLE_USER not seeded"));
        Set<Role> roles = new HashSet<>();
        roles.add(userRole);
        if (org != null) {
            roles.add(roleRepository.findByName(
                    newOrgOwner ? Role.RoleName.ROLE_ORG_OWNER : Role.RoleName.ROLE_ORG_MEMBER
            ).orElseThrow());
        }

        User user = User.builder()
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .email(req.getEmail().toLowerCase())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .enabled(true)
                .emailVerified(false)
                .organization(org)
                .roles(roles)
                .build();
        user = userRepository.save(user);

        if (newOrgOwner) {
            org.setOwner(user);
            organizationRepository.save(org);
        }

        return buildAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail().toLowerCase(), req.getPassword())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        UserPrincipal principal = UserPrincipal.from(user);
        String access = tokenProvider.generateToken(principal);
        String refresh = tokenProvider.generateRefreshToken(principal);
        return AuthResponse.builder()
                .accessToken(access)
                .refreshToken(refresh)
                .tokenType("Bearer")
                .expiresIn(tokenProvider.getExpirationMs() / 1000)
                .user(UserResponse.from(user))
                .build();
    }

    public String generateUniqueOrgCode() {
        for (int i = 0; i < 10; i++) {
            String code = randomCode(8);
            if (!organizationRepository.existsByCode(code)) return code;
        }
        throw new IllegalStateException("Could not generate unique org code");
    }

    private String randomCode(int len) {
        StringBuilder sb = new StringBuilder(len);
        for (int i = 0; i < len; i++) sb.append(ALPHABET.charAt(RAND.nextInt(ALPHABET.length())));
        return sb.toString();
    }
}
