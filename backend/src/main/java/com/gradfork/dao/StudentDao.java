package com.gradfork.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.StudentBean;

@Repository
public interface StudentDao extends JpaRepository<StudentBean, Integer> {

    // "User_Id" = the id field inside the "user" field of StudentBean
    Optional<StudentBean> findByUser_Id(int userId);

}
