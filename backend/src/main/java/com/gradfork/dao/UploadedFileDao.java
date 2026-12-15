package com.gradfork.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.gradfork.bean.UploadedFileBean;

@Repository
public interface UploadedFileDao extends JpaRepository<UploadedFileBean, Integer> {

    List<UploadedFileBean> findByUser_IdOrderByIdDesc(int userId);

    Optional<UploadedFileBean> findByIdAndUser_Id(int id, int userId);

}
