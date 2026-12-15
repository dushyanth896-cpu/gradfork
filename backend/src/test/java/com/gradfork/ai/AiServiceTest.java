package com.gradfork.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import com.gradfork.bean.StudentBean;
import com.gradfork.dao.GovernmentJobDao;
import com.gradfork.dao.HigherStudyDao;
import com.gradfork.dao.PrivateJobDao;
import com.gradfork.exception.AiServiceException;
import com.gradfork.exception.BadRequestException;

// The AI is replaced by a mock, so the test needs no internet and no API key.
@ExtendWith(MockitoExtension.class)
class AiServiceTest {

    @Mock
    private AiChatClient client;
    @Mock
    private HigherStudyDao higherStudyDao;
    @Mock
    private GovernmentJobDao governmentJobDao;
    @Mock
    private PrivateJobDao privateJobDao;
    @InjectMocks
    private AiService service;

    private StudentBean completeStudent() {
        StudentBean s = new StudentBean();
        s.setDepartment("CSE");
        s.setQualification("Bachelor's Degree");
        s.setCgpa(8.0);
        return s;
    }

    @Test
    void careerSuggestionsReturnParsedSections() {
        ReflectionTestUtils.setField(service, "model", "test/model");
        when(higherStudyDao.findAll()).thenReturn(List.of());
        when(governmentJobDao.findAll()).thenReturn(List.of());
        when(privateJobDao.findAll()).thenReturn(List.of());
        when(client.chat(anyString(), anyString())).thenReturn("## Reasons\n- Good CGPA");

        AiResponse response = service.careerSuggestions(completeStudent());

        assertEquals("Reasons", response.getSections().get(0).getHeading());
        assertEquals("test/model", response.getModel());
        assertEquals(AiResponse.DISCLAIMER, response.getDisclaimer());
    }

    @Test
    void incompleteProfileIsRejectedBeforeCallingTheAi() {
        assertThrows(BadRequestException.class, () -> service.careerSuggestions(new StudentBean()));
        verify(client, never()).chat(anyString(), anyString());
    }

    @Test
    void aiFailureIsPassedOn() {
        when(higherStudyDao.findAll()).thenReturn(List.of());
        when(governmentJobDao.findAll()).thenReturn(List.of());
        when(privateJobDao.findAll()).thenReturn(List.of());
        when(client.chat(anyString(), anyString())).thenThrow(new AiServiceException(504, "timeout"));
        AiServiceException e = assertThrows(AiServiceException.class, () -> service.careerSuggestions(completeStudent()));
        assertEquals(504, e.getStatus());
    }

    @Test
    void emptyAnswerFromAiIsAnError() {
        when(higherStudyDao.findAll()).thenReturn(List.of());
        when(governmentJobDao.findAll()).thenReturn(List.of());
        when(privateJobDao.findAll()).thenReturn(List.of());
        when(client.chat(anyString(), anyString())).thenReturn("   ");
        assertThrows(AiServiceException.class, () -> service.careerSuggestions(completeStudent()));
    }

    @Test
    void skillSuggestionsNeedAtLeastOneRole() {
        when(privateJobDao.findAll()).thenReturn(List.of());
        assertThrows(BadRequestException.class, () -> service.skillSuggestions(completeStudent(), null));
    }

}
