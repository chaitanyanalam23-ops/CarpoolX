package com.dhana.CarPoolX.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "CarPoolX API",
                version = "1.0",
                description = "In-city corporate carpool application for Bangalore"
        )
)
public class OpenApiConfig {
}
