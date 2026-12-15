package com.gradfork.bean;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Data the browser sends to POST/PUT /api/roadmap. The owner is never part of it (it comes from the JWT).
public class RoadmapRequest {

    @NotBlank(message = "Activity name is required")
    @Size(max = 150, message = "Activity name can have at most 150 characters")
    private String taskName;

    @Size(max = 1000, message = "Description can have at most 1000 characters")
    private String description;

    @NotBlank(message = "Career category is required")
    @Pattern(regexp = "^(Higher Studies|Government Jobs|Private Jobs)$",
            message = "Career category must be Higher Studies, Government Jobs or Private Jobs")
    private String careerCategory;

    @NotBlank(message = "Stage is required")
    @Size(max = 50, message = "Stage can have at most 50 characters")
    private String phase;

    @Pattern(regexp = "^(Pending|In Progress|Completed)?$", message = "Status must be Pending, In Progress or Completed")
    private String status;

    public String getTaskName() {
        return taskName;
    }

    public void setTaskName(String taskName) {
        this.taskName = taskName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCareerCategory() {
        return careerCategory;
    }

    public void setCareerCategory(String careerCategory) {
        this.careerCategory = careerCategory;
    }

    public String getPhase() {
        return phase;
    }

    public void setPhase(String phase) {
        this.phase = phase;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

}
