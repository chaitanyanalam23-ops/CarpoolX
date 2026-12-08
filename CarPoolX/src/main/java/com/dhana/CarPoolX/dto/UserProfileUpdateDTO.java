package com.dhana.CarPoolX.dto;

import com.dhana.CarPoolX.enums.Gender;
import com.dhana.CarPoolX.enums.PrimaryDomain;
import lombok.Data;

@Data
public class UserProfileUpdateDTO {

    private String firstName;
    private String lastName;
    private PrimaryDomain primaryDomain;
    private String subDomain;
    private Gender gender;
}

