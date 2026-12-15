package com.gradfork.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.GovernmentJobBean;

@Repository
public interface GovernmentJobDao extends JpaRepository<GovernmentJobBean, Integer> {

}
