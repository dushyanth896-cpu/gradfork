package com.gradfork.bean;

import jakarta.persistence.*;

// Column names are written out because the unique constraint below refers to them.
// One saved roadmap activity of one user. Default activities are saved the first time the user ticks them.
@Entity
@Table(name = "roadmap_tasks", uniqueConstraints = @UniqueConstraint(name = "uk_roadmap_user_task",
        columnNames = { "user_id", "career_category", "phase", "task_name" }))
public class RoadmapTaskBean {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserBean user;

    @Column(name = "task_name", nullable = false, length = 150)
    private String taskName;

    @Column(length = 1000)
    private String description;

    // Higher Studies / Government Jobs / Private Jobs
    @Column(name = "career_category", nullable = false, length = 30)
    private String careerCategory;

    // Stage name, for example "Foundation"
    @Column(name = "phase", nullable = false, length = 50)
    private String phase;

    // Pending / In Progress / Completed
    @Column(nullable = false, length = 20)
    private String status = "Pending";

    public void setOwner(UserBean user) {
        this.user = user;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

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
