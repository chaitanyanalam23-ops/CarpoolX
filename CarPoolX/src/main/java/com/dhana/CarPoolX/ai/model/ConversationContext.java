package com.dhana.CarPoolX.ai.model;

import com.dhana.CarPoolX.enums.PrimaryDomain;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ConversationContext {

    private PrimaryDomain requesterDomain;
    private String requesterSubDomain;

    private PrimaryDomain otherDomain;
    private String otherSubDomain;
}
