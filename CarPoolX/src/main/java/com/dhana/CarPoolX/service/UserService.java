package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.UserProfileUpdateDTO;
import com.dhana.CarPoolX.dto.UserRequestDTO;
import com.dhana.CarPoolX.dto.UserResponseDTO;

import java.util.List;

public interface UserService {

//    UserResponseDTO createUser(UserRequestDTO request);

    UserResponseDTO getUserById(Long id);

    List<UserResponseDTO> getAllUsers();

    UserResponseDTO updateProfile(
            Long id,
            UserProfileUpdateDTO request
    );
}

