package com.gradfork.bean;

import java.time.LocalDate;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.PositiveOrZero;

@Entity
@Table(name = "higher_studies")
public class HigherStudyBean {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private int id;

	@NotBlank(message = "Course name is required")
	@Column
	private String courseName;

	@NotBlank(message = "University name is required")
	@Column
	private String universityName;

	@NotBlank(message = "Country is required")
	@Column
	private String country;

	@DecimalMin(value = "0.0", message = "Minimum CGPA cannot be negative")
	@DecimalMax(value = "10.0", message = "Minimum CGPA cannot be more than 10")
	@Column
	private double minimumCgpa;

	@PositiveOrZero(message = "Fees cannot be negative")
	@Column
	private double estimatedFees;

	@Column
	private LocalDate applicationDeadline;

	@Column
	private String officialWebsite;

	public int getId() {
		return id;
	}

	public void setId(int id) {
		this.id = id;
	}

	public String getCourseName() {
		return courseName;
	}

	public void setCourseName(String courseName) {
		this.courseName = courseName;
	}

	public String getUniversityName() {
		return universityName;
	}

	public void setUniversityName(String universityName) {
		this.universityName = universityName;
	}

	public String getCountry() {
		return country;
	}

	public void setCountry(String country) {
		this.country = country;
	}

	public double getMinimumCgpa() {
		return minimumCgpa;
	}

	public void setMinimumCgpa(double minimumCgpa) {
		this.minimumCgpa = minimumCgpa;
	}

	public double getEstimatedFees() {
		return estimatedFees;
	}

	public void setEstimatedFees(double estimatedFees) {
		this.estimatedFees = estimatedFees;
	}

	public LocalDate getApplicationDeadline() {
		return applicationDeadline;
	}

	public void setApplicationDeadline(LocalDate applicationDeadline) {
		this.applicationDeadline = applicationDeadline;
	}

	public String getOfficialWebsite() {
		return officialWebsite;
	}

	public void setOfficialWebsite(String officialWebsite) {
		this.officialWebsite = officialWebsite;
	}

}
