package com.dhana.CarPoolX.service;

import com.dhana.CarPoolX.dto.UserProfileUpdateDTO;
import com.dhana.CarPoolX.dto.UserResponseDTO;
import com.dhana.CarPoolX.entity.User;
import com.dhana.CarPoolX.exception.ResourceNotFoundException;
import com.dhana.CarPoolX.mapper.UserMapper;
import com.dhana.CarPoolX.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public UserResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserMapper.toDTO(user);
    }

    @Override
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public UserResponseDTO updateProfile(
            Long id,
            UserProfileUpdateDTO request
    ) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getFirstName() != null)
            user.setFirstName(request.getFirstName());
        if (request.getLastName() != null)
            user.setLastName(request.getLastName());
        if (request.getPrimaryDomain() != null)
            user.setPrimaryDomain(request.getPrimaryDomain());
        if (request.getSubDomain() != null)
            user.setSubDomain(request.getSubDomain());
        if (request.getGender() != null)
            user.setGender(request.getGender());

        return UserMapper.toDTO(userRepository.save(user));
    }
}
