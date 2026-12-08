package com.dhana.CarPoolX.mapper;

import com.dhana.CarPoolX.dto.UserResponseDTO;
import com.dhana.CarPoolX.entity.User;

public class UserMapper {
    public static UserResponseDTO toDTO(User user) {
        return UserResponseDTO.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .primaryDomain(user.getPrimaryDomain())
                .subDomain(user.getSubDomain())
                .gender(user.getGender())
                .build();
    }
}
