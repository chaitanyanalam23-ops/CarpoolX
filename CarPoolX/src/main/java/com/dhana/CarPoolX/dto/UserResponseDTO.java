package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.Gender;
import com.dhana.CarPoolX.enums.PrimaryDomain;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserResponseDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private PrimaryDomain primaryDomain;
    private String subDomain;
    private Gender gender;
//    private boolean verified;
}

