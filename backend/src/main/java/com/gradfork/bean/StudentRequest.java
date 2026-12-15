package com.gradfork.bean;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Data the browser sends to PUT /api/students/me. The email is not here because it is the account email.
public class StudentRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name can have at most 100 characters")
    private String name;

    @NotBlank(message = "Department is required")
    @Size(max = 100, message = "Department can have at most 100 characters")
    private String department;

    @NotBlank(message = "Highest qualification is required")
    @Pattern(regexp = "^(Diploma|Bachelor's Degree|Master's Degree|Other)$",
            message = "Qualification must be Diploma, Bachelor's Degree, Master's Degree or Other")
    private String qualification;

    @Min(value = 2000, message = "Graduation year must be 2000 or later")
    @Max(value = 2100, message = "Graduation year is too far in the future")
    private Integer graduationYear;

    @DecimalMin(value = "0.0", message = "CGPA cannot be negative")
    @DecimalMax(value = "10.0", message = "CGPA cannot be more than 10")
    private Double cgpa;

    @Size(max = 500, message = "Skills can have at most 500 characters")
    private String skills;

    @Size(max = 100, message = "Preferred location can have at most 100 characters")
    private String preferredLocation;

    @DecimalMin(value = "0.0", message = "Budget cannot be negative")
    private Double approximateBudget;

    @Pattern(regexp = "^(Higher Studies|Government Jobs|Private Jobs|Not Sure)?$",
            message = "Preferred career path must be Higher Studies, Government Jobs, Private Jobs or Not Sure")
    private String careerPreference;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getQualification() {
        return qualification;
    }

    public void setQualification(String qualification) {
        this.qualification = qualification;
    }

    public Integer getGraduationYear() {
        return graduationYear;
    }

    public void setGraduationYear(Integer graduationYear) {
        this.graduationYear = graduationYear;
    }

    public Double getCgpa() {
        return cgpa;
    }

    public void setCgpa(Double cgpa) {
        this.cgpa = cgpa;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getPreferredLocation() {
        return preferredLocation;
    }

    public void setPreferredLocation(String preferredLocation) {
        this.preferredLocation = preferredLocation;
    }

    public Double getApproximateBudget() {
        return approximateBudget;
    }

    public void setApproximateBudget(Double approximateBudget) {
        this.approximateBudget = approximateBudget;
    }

    public String getCareerPreference() {
        return careerPreference;
    }

    public void setCareerPreference(String careerPreference) {
        this.careerPreference = careerPreference;
    }

}
