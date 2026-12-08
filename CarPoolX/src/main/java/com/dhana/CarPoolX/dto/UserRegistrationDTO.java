package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.Gender;
import com.dhana.CarPoolX.enums.PrimaryDomain;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserRegistrationDTO {

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    @Email
    @NotBlank
    private String email;

    @NotNull
    private PrimaryDomain primaryDomain;

    @Size(max = 100)
    private String subDomain;

    @NotNull
    private Gender gender;

    @NotBlank
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank
    private String otp;
}

