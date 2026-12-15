package com.gradfork.bean;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;

@Entity
@Table(name = "private_jobs")
public class PrivateJobBean {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private int id;

	@NotBlank(message = "Job role is required")
	@Column
	private String jobRole;

	@NotBlank(message = "Company name is required")
	@Column
	private String companyName;

	@Column
	private String requiredSkills;

	@DecimalMin(value = "0.0", message = "Minimum CGPA cannot be negative")
	@DecimalMax(value = "10.0", message = "Minimum CGPA cannot be more than 10")
	@Column
	private double minimumCgpa;

	@Column
	private String location;

	@Column
	private String salaryRange;

	@Column
	private String applicationLink;

	public int getId() {
		return id;
	}

	public void setId(int id) {
		this.id = id;
	}

	public String getJobRole() {
		return jobRole;
	}

	public void setJobRole(String jobRole) {
		this.jobRole = jobRole;
	}

	public String getCompanyName() {
		return companyName;
	}

	public void setCompanyName(String companyName) {
		this.companyName = companyName;
	}

	public String getRequiredSkills() {
		return requiredSkills;
	}

	public void setRequiredSkills(String requiredSkills) {
		this.requiredSkills = requiredSkills;
	}

	public double getMinimumCgpa() {
		return minimumCgpa;
	}

	public void setMinimumCgpa(double minimumCgpa) {
		this.minimumCgpa = minimumCgpa;
	}

	public String getLocation() {
		return location;
	}

	public void setLocation(String location) {
		this.location = location;
	}

	public String getSalaryRange() {
		return salaryRange;
	}

	public void setSalaryRange(String salaryRange) {
		this.salaryRange = salaryRange;
	}

	public String getApplicationLink() {
		return applicationLink;
	}

	public void setApplicationLink(String applicationLink) {
		this.applicationLink = applicationLink;
	}

}
