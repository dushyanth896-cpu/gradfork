package com.gradfork.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.gradfork.bean.RoadmapRequest;
import com.gradfork.bean.RoadmapTaskBean;
import com.gradfork.bean.UserBean;
import com.gradfork.dao.RoadmapTaskDao;
import com.gradfork.dao.UserDao;
import com.gradfork.exception.ConflictException;
import com.gradfork.exception.ResourceNotFoundException;
import com.gradfork.security.SecurityUtil;

import jakarta.validation.Valid;

// Every method works only on rows of the logged-in user.
@RestController
@RequestMapping("/api/roadmap")
public class RoadmapTaskController {

    @Autowired
    private RoadmapTaskDao dao;

    @Autowired
    private UserDao userDao;

    // GET /api/roadmap  (optional ?career=Higher Studies)
    @GetMapping
    public List<RoadmapTaskBean> getMine(@RequestParam(name = "career", required = false) String career,
            Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        if (career == null || career.isBlank()) {
            return dao.findByUser_IdOrderByIdAsc(userId);
        }
        return dao.findByUser_IdAndCareerCategoryOrderByIdAsc(userId, career);
    }

    // POST /api/roadmap
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoadmapTaskBean add(@Valid @RequestBody RoadmapRequest request, Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        String name = request.getTaskName().trim();
        if (dao.existsByUser_IdAndCareerCategoryAndPhaseAndTaskNameIgnoreCase(userId, request.getCareerCategory(),
                request.getPhase().trim(), name)) {
            throw new ConflictException("This activity already exists in this stage");
        }
        UserBean owner = userDao.findById(userId).orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        RoadmapTaskBean task = new RoadmapTaskBean();
        task.setOwner(owner);
        copy(request, task);
        return dao.save(task);
    }

    // PUT /api/roadmap/{id}
    @PutMapping("/{id}")
    public RoadmapTaskBean update(@PathVariable("id") int id, @Valid @RequestBody RoadmapRequest request,
            Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        // findByIdAndUser_Id: a row that belongs to someone else is reported as "not found".
        RoadmapTaskBean task = dao.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap activity not found with id " + id));

        boolean sameIdentity = task.getTaskName().equalsIgnoreCase(request.getTaskName().trim())
                && task.getPhase().equals(request.getPhase().trim())
                && task.getCareerCategory().equals(request.getCareerCategory());
        if (!sameIdentity && dao.existsByUser_IdAndCareerCategoryAndPhaseAndTaskNameIgnoreCase(userId,
                request.getCareerCategory(), request.getPhase().trim(), request.getTaskName().trim())) {
            throw new ConflictException("This activity already exists in this stage");
        }
        copy(request, task);
        return dao.save(task);
    }

    // DELETE /api/roadmap/{id}
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") int id, Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        RoadmapTaskBean task = dao.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap activity not found with id " + id));
        dao.delete(task);
    }

    private void copy(RoadmapRequest request, RoadmapTaskBean task) {
        task.setTaskName(request.getTaskName().trim());
        task.setDescription(request.getDescription() == null ? null : request.getDescription().trim());
        task.setCareerCategory(request.getCareerCategory());
        task.setPhase(request.getPhase().trim());
        task.setStatus(request.getStatus() == null || request.getStatus().isEmpty() ? "Pending" : request.getStatus());
    }

}
