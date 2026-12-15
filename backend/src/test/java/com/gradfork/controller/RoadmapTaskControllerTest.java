package com.gradfork.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import com.gradfork.bean.RoadmapRequest;
import com.gradfork.bean.RoadmapTaskBean;
import com.gradfork.dao.RoadmapTaskDao;
import com.gradfork.dao.UserDao;
import com.gradfork.exception.ConflictException;
import com.gradfork.exception.ResourceNotFoundException;
import com.gradfork.security.InvalidTokenException;

@ExtendWith(MockitoExtension.class)
class RoadmapTaskControllerTest {

    @Mock
    private RoadmapTaskDao dao;
    @Mock
    private UserDao userDao;
    @InjectMocks
    private RoadmapTaskController controller;

    private Authentication as(int userId) {
        return new UsernamePasswordAuthenticationToken(Integer.valueOf(userId), null, List.of());
    }

    private RoadmapRequest request(String name) {
        RoadmapRequest r = new RoadmapRequest();
        r.setTaskName(name);
        r.setCareerCategory("Higher Studies");
        r.setPhase("Foundation");
        r.setStatus("Completed");
        return r;
    }

    @Test
    void listUsesTheIdFromTheTokenOnly() {
        when(dao.findByUser_IdOrderByIdAsc(5)).thenReturn(List.of(new RoadmapTaskBean()));
        assertEquals(1, controller.getMine(null, as(5)).size());
        verify(dao, never()).findAll();
    }

    @Test
    void anotherUsersTaskLooksLikeItDoesNotExist() {
        // Task 10 belongs to user 1. User 2 asks for it, so the "by id AND owner" query finds nothing.
        when(dao.findByIdAndUser_Id(10, 2)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> controller.update(10, request("x"), as(2)));
        assertThrows(ResourceNotFoundException.class, () -> controller.delete(10, as(2)));
        verify(dao, never()).delete(any());
        verify(dao, never()).save(any());
    }

    @Test
    void duplicateActivityInSameStageIsConflict() {
        when(dao.existsByUser_IdAndCareerCategoryAndPhaseAndTaskNameIgnoreCase(3, "Higher Studies", "Foundation", "Read"))
                .thenReturn(true);
        assertThrows(ConflictException.class, () -> controller.add(request("Read"), as(3)));
        verify(dao, never()).save(any());
    }

    @Test
    void requestWithoutLoginIsRejected() {
        assertThrows(InvalidTokenException.class, () -> controller.getMine(null, null));
    }

}
