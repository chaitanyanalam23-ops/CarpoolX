package com.dhana.CarPoolX.ai.prompt;

import com.dhana.CarPoolX.entity.User;
import org.springframework.stereotype.Component;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Component
public class ConversationPromptBuilder {

    private final Random random = new Random();

    private final List<String> styles = List.of(
            "Casual-Vibe", "Tech-Trends", "Office-Culture", "Productivity-Hacks", "Industry-Future"
    );

    public String build(User a, User b) {
        // 1. Capture Real-Time Context
        ZonedDateTime now = ZonedDateTime.now();
        String currentTime = now.format(DateTimeFormatter.ofPattern("hh:mm a"));
        String dayOfWeek = now.getDayOfWeek().toString();
        String country = "India"; // You can also pull this from user profile or System property

        // 2. Determine "Vibe" based on time
        String timeContext = (now.getHour() < 12) ? "Morning (start of the day)" : "Evening (winding down)";
        String selectedStyle = styles.get(random.nextInt(styles.size()));

        return """
        You are a friendly corporate carpool assistant. Generate 3-5 unique icebreakers for two colleagues.
        
        CURRENT CONTEXT:
        - Location: %s
        - Time: %s (%s)
        - Day: %s
        
        PARTICIPANTS:
        - Person A: %s (Focus: %s)
        - Person B: %s (Focus: %s)
        
        THEME FOR THIS RIDE: %s
        
        INSTRUCTIONS:
        1. Mix it up: Give 1 question about the current "vibe" (weather/time/day) and 2 about their professional fields (%s and %s).
        2. Casual but Professional: Avoid being a "robot." Use natural language.
        3. If it's Monday, acknowledge the start of the week. If it's Friday, mention the weekend.
        4. Since they are in %s, feel free to reference local workplace culture norms.
        CONSTRAINTS:
        - No emojis.
        - Max 15 words per bullet point.
        - No overly personal questions.
        - Return ONLY a bulleted list.
        """
                .formatted(
                        country, currentTime, timeContext, dayOfWeek,
                        a.getPrimaryDomain(), a.getSubDomain(),
                        b.getPrimaryDomain(), b.getSubDomain(),
                        selectedStyle,
                        a.getPrimaryDomain(), b.getPrimaryDomain(),
                        country
                );
    }
}