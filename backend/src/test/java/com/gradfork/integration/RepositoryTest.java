package com.gradfork.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import com.gradfork.bean.RoadmapTaskBean;
import com.gradfork.bean.StudentBean;
import com.gradfork.bean.UserBean;
import com.gradfork.dao.RoadmapTaskDao;
import com.gradfork.dao.StudentDao;
import com.gradfork.dao.UserDao;

// Checks the DAO (repository) methods against the in-memory H2 database.
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:gradfork_repo;MODE=MySQL;DB_CLOSE_DELAY=-1")
@ActiveProfiles("test")
class RepositoryTest {

    @Autowired
    private UserDao userDao;
    @Autowired
    private StudentDao studentDao;
    @Autowired
    private RoadmapTaskDao roadmapDao;

    private UserBean user(String email) {
        UserBean u = new UserBean();
        u.setFullName("Repo Test");
        u.setEmail(email);
        u.setPasswordHash("$2a$10$abcdefghijklmnopqrstuvabcdefghijklmnopqrstuvabcdefghij");
        return userDao.save(u);
    }

    @Test
    void userCanBeFoundByEmail() {
        user("repo1@example.com");
        assertTrue(userDao.findByEmail("repo1@example.com").isPresent());
        assertTrue(userDao.existsByEmail("repo1@example.com"));
        assertTrue(userDao.findByEmail("missing@example.com").isEmpty());
    }

    @Test
    void studentIsFoundByOwnerId() {
        UserBean u = user("repo2@example.com");
        StudentBean s = new StudentBean();
        s.setOwner(u);
        s.setName("Repo Test");
        s.setEmail(u.getEmail());
        studentDao.save(s);
        assertTrue(studentDao.findByUser_Id(u.getId()).isPresent());
        assertTrue(studentDao.findByUser_Id(u.getId() + 1000).isEmpty());
    }

    @Test
    void roadmapQueriesAreScopedToTheOwner() {
        UserBean a = user("repo3a@example.com");
        UserBean b = user("repo3b@example.com");
        RoadmapTaskBean t = new RoadmapTaskBean();
        t.setOwner(a);
        t.setTaskName("Task");
        t.setCareerCategory("Private Jobs");
        t.setPhase("Foundation");
        RoadmapTaskBean saved = roadmapDao.save(t);

        assertEquals(1, roadmapDao.findByUser_IdOrderByIdAsc(a.getId()).size());
        assertEquals(0, roadmapDao.findByUser_IdOrderByIdAsc(b.getId()).size());
        assertTrue(roadmapDao.findByIdAndUser_Id(saved.getId(), a.getId()).isPresent());
        assertTrue(roadmapDao.findByIdAndUser_Id(saved.getId(), b.getId()).isEmpty());
        assertTrue(roadmapDao.existsByUser_IdAndCareerCategoryAndPhaseAndTaskNameIgnoreCase(a.getId(), "Private Jobs",
                "Foundation", "task"));
    }

}
