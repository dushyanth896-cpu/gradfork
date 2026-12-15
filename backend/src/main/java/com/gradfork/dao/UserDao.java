package com.gradfork.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.UserBean;

@Repository
public interface UserDao extends JpaRepository<UserBean, Integer> {

    Optional<UserBean> findByEmail(String email);

    boolean existsByEmail(String email);

}
