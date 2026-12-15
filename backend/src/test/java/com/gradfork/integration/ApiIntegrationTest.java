package com.gradfork.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.context.ActiveProfiles;

import com.gradfork.ai.AiChatClient;

/**
 * Starts the whole application (with in-memory H2 instead of MySQL, see application-test.properties)
 * on port 18080 and calls it with Java's HttpClient. It tests the real security filter chain,
 * the JWT, validation, the global exception handler and the database layer together.
 * The AI is replaced by a fake, so no OpenRouter key or internet is needed.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.DEFINED_PORT)
@ActiveProfiles("test")
class ApiIntegrationTest {

    private static final String BASE = "http://localhost:18080/api";
    private final HttpClient http = HttpClient.newHttpClient();

    @TestConfiguration
    static class FakeAi {
        @Bean
        @Primary
        AiChatClient fakeAi() {
            return (system, user) -> "## Recommended Career Direction\n- Private Jobs\n## Reasons\n- Fake answer for the test";
        }
    }

    // ---------- tiny helpers ----------

    private HttpResponse<String> send(String method, String path, String token, String json) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(BASE + path));
        if (token != null) {
            b.header("Authorization", "Bearer " + token);
        }
        if (json != null) {
            b.header("Content-Type", "application/json");
        }
        b.method(method, json == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json));
        return http.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String field(String json, String name) {
        Matcher m = Pattern.compile("\"" + name + "\"\\s*:\\s*\"?([^\",}]+)\"?").matcher(json);
        assertTrue(m.find(), "field " + name + " not found in " + json);
        return m.group(1);
    }

    private String newEmail() {
        return "user" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
    }

    private String registerAndLogin(String email) throws Exception {
        String reg = "{\"fullName\":\"Test User\",\"email\":\"" + email
                + "\",\"password\":\"Passw0rd123\",\"confirmPassword\":\"Passw0rd123\"}";
        assertEquals(201, send("POST", "/auth/register", null, reg).statusCode());
        HttpResponse<String> login = send("POST", "/auth/login", null,
                "{\"email\":\"" + email + "\",\"password\":\"Passw0rd123\"}");
        assertEquals(200, login.statusCode());
        return field(login.body(), "token");
    }

    private static final String PROFILE = "{\"name\":\"Test User\",\"department\":\"CSE\",\"qualification\":\"Bachelor's Degree\","
            + "\"graduationYear\":2028,\"cgpa\":8.1,\"skills\":\"Java, SQL\",\"preferredLocation\":\"Chennai\","
            + "\"approximateBudget\":300000,\"careerPreference\":\"Not Sure\"}";

    // ---------- tests ----------

    @Test
    void healthIsPublic() throws Exception {
        assertEquals(200, send("GET", "/health", null, null).statusCode());
    }

    @Test
    void protectedUrlsReturn401WithoutOrWithBadToken() throws Exception {
        assertEquals(401, send("GET", "/students/me", null, null).statusCode());
        assertEquals(401, send("GET", "/higher-studies", null, null).statusCode());
        assertEquals(401, send("GET", "/students/me", "not.a.token", null).statusCode());
        assertEquals(401, send("POST", "/ai/career-suggestions", null, null).statusCode());
    }

    @Test
    void registrationValidationAndDuplicateEmail() throws Exception {
        String email = newEmail();
        String weak = "{\"fullName\":\"A\",\"email\":\"" + email + "\",\"password\":\"abc\",\"confirmPassword\":\"abc\"}";
        assertEquals(400, send("POST", "/auth/register", null, weak).statusCode());
        String mismatch = "{\"fullName\":\"A\",\"email\":\"" + email + "\",\"password\":\"Passw0rd123\",\"confirmPassword\":\"Other1234\"}";
        assertEquals(400, send("POST", "/auth/register", null, mismatch).statusCode());
        registerAndLogin(email);
        String again = "{\"fullName\":\"A\",\"email\":\"" + email.toUpperCase() + "\",\"password\":\"Passw0rd123\",\"confirmPassword\":\"Passw0rd123\"}";
        assertEquals(409, send("POST", "/auth/register", null, again).statusCode());
    }

    @Test
    void loginFailsWithWrongPasswordAndNeverReturnsPasswordHash() throws Exception {
        String email = newEmail();
        registerAndLogin(email);
        HttpResponse<String> bad = send("POST", "/auth/login", null, "{\"email\":\"" + email + "\",\"password\":\"WrongPass1\"}");
        assertEquals(401, bad.statusCode());
        HttpResponse<String> good = send("POST", "/auth/login", null, "{\"email\":\"" + email + "\",\"password\":\"Passw0rd123\"}");
        assertFalse(good.body().contains("passwordHash"));
        assertFalse(good.body().contains("$2"));
    }

    @Test
    void profileCanBeCreatedUpdatedAndValidated() throws Exception {
        String token = registerAndLogin(newEmail());
        HttpResponse<String> first = send("GET", "/students/me", token, null);
        assertEquals(200, first.statusCode());
        assertFalse(first.body().contains("passwordHash"));
        assertEquals(200, send("PUT", "/students/me", token, PROFILE).statusCode());
        assertEquals("CSE", field(send("GET", "/students/me", token, null).body(), "department"));
        assertEquals(400, send("PUT", "/students/me", token, PROFILE.replace("8.1", "11")).statusCode());
        assertEquals(400, send("PUT", "/students/me", token, PROFILE.replace("Bachelor's Degree", "PhD")).statusCode());
    }

    @Test
    void roadmapRowsAreIsolatedBetweenUsers() throws Exception {
        String tokenA = registerAndLogin(newEmail());
        String tokenB = registerAndLogin(newEmail());
        String task = "{\"taskName\":\"Read syllabus\",\"careerCategory\":\"Higher Studies\",\"phase\":\"Foundation\",\"status\":\"Completed\"}";

        HttpResponse<String> created = send("POST", "/roadmap", tokenA, task);
        assertEquals(201, created.statusCode());
        String id = field(created.body(), "id");

        // duplicate for the same user -> 409; the same activity for another user is fine
        assertEquals(409, send("POST", "/roadmap", tokenA, task).statusCode());
        assertEquals(201, send("POST", "/roadmap", tokenB, task).statusCode());

        // B cannot see, change or delete A's row
        assertFalse(send("GET", "/roadmap", tokenB, null).body().contains("\"id\":" + id + ","));
        assertEquals(404, send("PUT", "/roadmap/" + id, tokenB, task.replace("Completed", "Pending")).statusCode());
        assertEquals(404, send("DELETE", "/roadmap/" + id, tokenB, null).statusCode());

        // A still can
        assertEquals(200, send("PUT", "/roadmap/" + id, tokenA, task.replace("Completed", "Pending")).statusCode());
        assertEquals(204, send("DELETE", "/roadmap/" + id, tokenA, null).statusCode());
    }

    @Test
    void opportunityCrudWorksWhenLoggedIn() throws Exception {
        String token = registerAndLogin(newEmail());
        String body = "{\"courseName\":\"[SAMPLE] MS\",\"universityName\":\"Sample Univ\",\"country\":\"India\","
                + "\"minimumCgpa\":7.5,\"estimatedFees\":100000}";
        HttpResponse<String> created = send("POST", "/higher-studies", token, body);
        assertEquals(201, created.statusCode());
        String id = field(created.body(), "id");
        assertEquals(200, send("GET", "/higher-studies/" + id, token, null).statusCode());
        assertEquals(200, send("PUT", "/higher-studies/" + id, token, body.replace("7.5", "8.0")).statusCode());
        assertEquals(400, send("POST", "/higher-studies", token, body.replace("[SAMPLE] MS", "")).statusCode());
        assertEquals(204, send("DELETE", "/higher-studies/" + id, token, null).statusCode());
        assertEquals(404, send("GET", "/higher-studies/" + id, token, null).statusCode());
    }

    @Test
    void aiNeedsCompleteProfileThenReturnsSections() throws Exception {
        String token = registerAndLogin(newEmail());
        send("GET", "/students/me", token, null); // creates the empty profile
        assertEquals(400, send("POST", "/ai/career-suggestions", token, null).statusCode());
        send("PUT", "/students/me", token, PROFILE);
        HttpResponse<String> ok = send("POST", "/ai/career-suggestions", token, null);
        assertEquals(200, ok.statusCode());
        assertTrue(ok.body().contains("Recommended Career Direction"));
        assertTrue(ok.body().contains("disclaimer"));
        assertEquals(400, send("POST", "/ai/preparation-plan", token, "{\"careerPath\":\"Space\",\"weeksAvailable\":5}").statusCode());
        assertEquals(200, send("POST", "/ai/preparation-plan", token, "{\"careerPath\":\"Government Jobs\",\"weeksAvailable\":8}").statusCode());
    }

    @Test
    void resumeUploadRulesAndOwnership() throws Exception {
        String tokenA = registerAndLogin(newEmail());
        String tokenB = registerAndLogin(newEmail());

        assertEquals(204, send("GET", "/files/my-resume", tokenA, null).statusCode());
        assertEquals(400, upload(tokenA, "notes.txt", "text/plain", "hello".getBytes(StandardCharsets.UTF_8)).statusCode());
        assertEquals(400, upload(tokenA, "fake.pdf", "application/pdf", "this is not a pdf".getBytes(StandardCharsets.UTF_8)).statusCode());

        byte[] pdf = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n".getBytes(StandardCharsets.US_ASCII);
        HttpResponse<String> ok = upload(tokenA, "../../my resume.pdf", "application/pdf", pdf);
        assertEquals(201, ok.statusCode());
        assertFalse(ok.body().contains("storedName"));
        String id = field(ok.body(), "id");

        assertEquals(200, send("GET", "/files/my-resume", tokenA, null).statusCode());
        assertEquals(200, send("GET", "/files/" + id + "/download", tokenA, null).statusCode());
        assertEquals(404, send("GET", "/files/" + id + "/download", tokenB, null).statusCode());
        assertEquals(404, send("DELETE", "/files/" + id, tokenB, null).statusCode());
        assertEquals(204, send("DELETE", "/files/" + id, tokenA, null).statusCode());
        assertEquals(204, send("GET", "/files/my-resume", tokenA, null).statusCode());
    }

    private HttpResponse<String> upload(String token, String fileName, String contentType, byte[] content) throws Exception {
        String boundary = "----gradfork" + UUID.randomUUID();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"" + fileName
                + "\"\r\nContent-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(content);
        out.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        HttpRequest request = HttpRequest.newBuilder(URI.create(BASE + "/files/upload"))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray())).build();
        return http.send(request, HttpResponse.BodyHandlers.ofString());
    }

}
