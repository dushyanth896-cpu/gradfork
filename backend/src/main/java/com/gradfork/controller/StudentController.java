package com.gradfork.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.gradfork.bean.StudentBean;
import com.gradfork.bean.StudentRequest;
import com.gradfork.bean.UserBean;
import com.gradfork.dao.StudentDao;
import com.gradfork.dao.UserDao;
import com.gradfork.exception.ResourceNotFoundException;
import com.gradfork.security.SecurityUtil;

import jakarta.validation.Valid;

// "me" = the logged-in user. There is no {id} in the URL, so nobody can ask for someone else's profile.
@RestController
@RequestMapping("/api/students")
public class StudentController {

    @Autowired
    private StudentDao studentDao;

    @Autowired
    private UserDao userDao;

    // GET /api/students/me : the profile of the logged-in user (an empty one is created on first use)
    @GetMapping("/me")
    public StudentBean getMyProfile(Authentication authentication) {
        return findOrCreate(SecurityUtil.userId(authentication));
    }

    // PUT /api/students/me : save the profile
    @PutMapping("/me")
    public StudentBean updateMyProfile(@Valid @RequestBody StudentRequest request, Authentication authentication) {
        StudentBean student = findOrCreate(SecurityUtil.userId(authentication));
        student.setName(request.getName().trim());
        student.setDepartment(request.getDepartment().trim());
        student.setQualification(request.getQualification());
        student.setGraduationYear(request.getGraduationYear());
        student.setCgpa(request.getCgpa());
        student.setSkills(request.getSkills() == null ? null : request.getSkills().trim());
        student.setPreferredLocation(request.getPreferredLocation() == null ? null : request.getPreferredLocation().trim());
        student.setApproximateBudget(request.getApproximateBudget());
        student.setCareerPreference(request.getCareerPreference() == null || request.getCareerPreference().isEmpty()
                ? null : request.getCareerPreference());
        return studentDao.save(student);
    }

    // Used here and by the AI controller.
    StudentBean findOrCreate(int userId) {
        return studentDao.findByUser_Id(userId).orElseGet(() -> {
            UserBean user = userDao.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
            StudentBean student = new StudentBean();
            student.setOwner(user);
            student.setName(user.getFullName());
            student.setEmail(user.getEmail());
            return studentDao.save(student);
        });
    }

}
