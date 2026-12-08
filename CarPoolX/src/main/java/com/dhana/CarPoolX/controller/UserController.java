package com.dhana.CarPoolX.controller;

import com.dhana.CarPoolX.dto.UserProfileUpdateDTO;
import com.dhana.CarPoolX.dto.UserRequestDTO;
import com.dhana.CarPoolX.dto.UserResponseDTO;
import com.dhana.CarPoolX.service.UserService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "User APIs", description = "Corporate user management")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    public UserResponseDTO getUser(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @GetMapping
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/{id}")
    public UserResponseDTO updateProfile(
            @PathVariable Long id,
            @RequestBody UserProfileUpdateDTO request
    ) {
        return userService.updateProfile(id, request);
    }
}
