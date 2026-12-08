package com.dhana.CarPoolX.entity;

import com.dhana.CarPoolX.enums.Gender;
import com.dhana.CarPoolX.enums.PrimaryDomain;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String firstName;
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    // 🔐 AUTH FIELDS
    @Column(nullable = false)
    private String password;              // BCrypt hash
    @Column(nullable = false)
    private boolean verified;              // email verified via OTP
    private boolean active = true;         // soft disable if needed

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrimaryDomain primaryDomain;

    @Size(max = 100)
    private String subDomain;

    @Enumerated(EnumType.STRING)
    private Gender gender;
}
