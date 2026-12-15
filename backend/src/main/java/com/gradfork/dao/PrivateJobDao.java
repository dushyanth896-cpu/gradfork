package com.gradfork.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.PrivateJobBean;

@Repository
public interface PrivateJobDao extends JpaRepository<PrivateJobBean, Integer> {

}
