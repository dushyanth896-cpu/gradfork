package com.gradfork.bean;

import jakarta.persistence.*;

// Student profile. Each user has exactly one profile (users 1 --- 1 students).
// The "user" field has NO getter on purpose: that way the owner (and the password hash
// inside it) can never be written into the JSON that goes to the browser.
@Entity
@Table(name = "students")
public class StudentBean {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private UserBean user;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(length = 100)
    private String department;

    // Diploma / Bachelor's Degree / Master's Degree / Other
    @Column(length = 30)
    private String qualification;

    @Column
    private Integer graduationYear;

    @Column
    private Double cgpa;

    @Column(length = 500)
    private String skills;

    @Column(length = 100)
    private String preferredLocation;

    // Approximate yearly budget in rupees (optional)
    @Column
    private Double approximateBudget;

    // Higher Studies / Government Jobs / Private Jobs / Not Sure
    @Column(length = 30)
    private String careerPreference;

    public void setOwner(UserBean user) {
        this.user = user;
    }

    // True when the fields that AI suggestions need are filled in.
    public boolean isProfileComplete() {
        return department != null && !department.isBlank()
                && qualification != null && !qualification.isBlank()
                && cgpa != null;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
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
