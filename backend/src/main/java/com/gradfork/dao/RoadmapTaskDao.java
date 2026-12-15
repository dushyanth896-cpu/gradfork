package com.gradfork.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.RoadmapTaskBean;

@Repository
public interface RoadmapTaskDao extends JpaRepository<RoadmapTaskBean, Integer> {

    List<RoadmapTaskBean> findByUser_IdOrderByIdAsc(int userId);

    List<RoadmapTaskBean> findByUser_IdAndCareerCategoryOrderByIdAsc(int userId, String careerCategory);

    // Looking up by BOTH id and owner means another user's row is simply "not found".
    Optional<RoadmapTaskBean> findByIdAndUser_Id(int id, int userId);

    boolean existsByUser_IdAndCareerCategoryAndPhaseAndTaskNameIgnoreCase(int userId, String careerCategory,
            String phase, String taskName);

}
