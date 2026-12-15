package com.gradfork.ai;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.gradfork.bean.StudentBean;
import com.gradfork.dao.StudentDao;
import com.gradfork.exception.BadRequestException;
import com.gradfork.security.SecurityUtil;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// All AI endpoints. The student's data is read from MySQL using the id from the JWT,
// so the browser cannot ask the AI about somebody else's profile.
@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @Autowired
    private StudentDao studentDao;

    // POST /api/ai/career-suggestions   (no body)
    @PostMapping("/career-suggestions")
    public AiResponse careerSuggestions(Authentication authentication) {
        return aiService.careerSuggestions(myProfile(authentication));
    }

    // POST /api/ai/skill-suggestions   body: { "privateJobIds": [1, 2] }  (empty = all roles)
    @PostMapping("/skill-suggestions")
    public AiResponse skillSuggestions(@RequestBody(required = false) SkillRequest request, Authentication authentication) {
        List<Integer> ids = request == null ? null : request.getPrivateJobIds();
        return aiService.skillSuggestions(myProfile(authentication), ids);
    }

    // POST /api/ai/preparation-plan   body: { "careerPath": "Government Jobs", "weeksAvailable": 12 }
    @PostMapping("/preparation-plan")
    public AiResponse preparationPlan(@Valid @RequestBody PlanRequest request, Authentication authentication) {
        return aiService.preparationPlan(myProfile(authentication), request.getCareerPath(), request.getWeeksAvailable());
    }

    // POST /api/ai/career-explanation   body: { "careerPath": "Higher Studies" }
    @PostMapping("/career-explanation")
    public AiResponse careerExplanation(@Valid @RequestBody ExplainRequest request, Authentication authentication) {
        return aiService.careerExplanation(myProfile(authentication), request.getCareerPath());
    }

    private StudentBean myProfile(Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        return studentDao.findByUser_Id(userId)
                .orElseThrow(() -> new BadRequestException("Please complete your profile before using AI suggestions."));
    }

    // ---------- request bodies ----------

    public static class SkillRequest {
        private List<Integer> privateJobIds;

        public List<Integer> getPrivateJobIds() {
            return privateJobIds;
        }

        public void setPrivateJobIds(List<Integer> privateJobIds) {
            this.privateJobIds = privateJobIds;
        }
    }

    public static class PlanRequest {
        @NotBlank(message = "Career path is required")
        @Pattern(regexp = "^(Higher Studies|Government Jobs|Private Jobs)$",
                message = "Career path must be Higher Studies, Government Jobs or Private Jobs")
        private String careerPath;

        @Min(value = 1, message = "Weeks available must be at least 1")
        @Max(value = 52, message = "Weeks available can be at most 52")
        private int weeksAvailable = 12;

        public String getCareerPath() {
            return careerPath;
        }

        public void setCareerPath(String careerPath) {
            this.careerPath = careerPath;
        }

        public int getWeeksAvailable() {
            return weeksAvailable;
        }

        public void setWeeksAvailable(int weeksAvailable) {
            this.weeksAvailable = weeksAvailable;
        }
    }

    public static class ExplainRequest {
        @NotBlank(message = "Career path is required")
        @Pattern(regexp = "^(Higher Studies|Government Jobs|Private Jobs)$",
                message = "Career path must be Higher Studies, Government Jobs or Private Jobs")
        private String careerPath;

        public String getCareerPath() {
            return careerPath;
        }

        public void setCareerPath(String careerPath) {
            this.careerPath = careerPath;
        }
    }

}
