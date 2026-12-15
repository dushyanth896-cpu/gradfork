package com.gradfork.ai;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.gradfork.bean.GovernmentJobBean;
import com.gradfork.bean.HigherStudyBean;
import com.gradfork.bean.PrivateJobBean;
import com.gradfork.bean.StudentBean;
import com.gradfork.dao.GovernmentJobDao;
import com.gradfork.dao.HigherStudyDao;
import com.gradfork.dao.PrivateJobDao;
import com.gradfork.exception.BadRequestException;

// Glue: build the prompt -> ask the AI -> turn the text into sections.
@Service
public class AiService {

    @Autowired
    private AiChatClient client;

    @Autowired
    private HigherStudyDao higherStudyDao;

    @Autowired
    private GovernmentJobDao governmentJobDao;

    @Autowired
    private PrivateJobDao privateJobDao;

    @Value("${openrouter.model}")
    private String model;

    public AiResponse careerSuggestions(StudentBean student) {
        requireProfile(student);
        String prompt = AiPromptBuilder.careerSuggestions(student, higherStudyDao.findAll(),
                governmentJobDao.findAll(), privateJobDao.findAll());
        return ask(prompt);
    }

    public AiResponse skillSuggestions(StudentBean student, List<Integer> privateJobIds) {
        requireProfile(student);
        List<PrivateJobBean> selected = new ArrayList<>();
        if (privateJobIds == null || privateJobIds.isEmpty()) {
            selected = privateJobDao.findAll();
        } else {
            selected = privateJobDao.findAllById(privateJobIds);
        }
        if (selected.isEmpty()) {
            throw new BadRequestException("There are no private job roles to compare with. Add one on the Private Jobs page first.");
        }
        return ask(AiPromptBuilder.skillSuggestions(student, selected));
    }

    public AiResponse preparationPlan(StudentBean student, String careerPath, int weeks) {
        requireProfile(student);
        return ask(AiPromptBuilder.preparationPlan(student, careerPath, weeks));
    }

    public AiResponse careerExplanation(StudentBean student, String careerPath) {
        requireProfile(student);
        return ask(AiPromptBuilder.careerExplanation(student, careerPath));
    }

    private AiResponse ask(String userPrompt) {
        String answer = client.chat(AiPromptBuilder.systemPrompt(), userPrompt);
        return new AiResponse(AiResponseParser.parse(answer), model);
    }

    private void requireProfile(StudentBean student) {
        if (!student.isProfileComplete()) {
            throw new BadRequestException(
                    "Please complete your profile (department, highest qualification and CGPA) before using AI suggestions.");
        }
    }

}
