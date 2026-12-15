package com.gradfork.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.HigherStudyBean;

@Repository
public interface HigherStudyDao extends JpaRepository<HigherStudyBean, Integer> {

}
