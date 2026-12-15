package com.gradfork.controller;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.gradfork.bean.UploadedFileBean;
import com.gradfork.bean.UserBean;
import com.gradfork.dao.UploadedFileDao;
import com.gradfork.dao.UserDao;
import com.gradfork.exception.BadRequestException;
import com.gradfork.exception.ResourceNotFoundException;
import com.gradfork.security.SecurityUtil;

/**
 * Resume (PDF) upload. The PDF is saved in a folder on the server's disk (app.upload-dir);
 * the database only keeps the file's details and which user owns it.
 * Every student has at most one resume: uploading a new one replaces the old one.
 */
@RestController
@RequestMapping("/api/files")
public class FileController {

    private static final long MAX_BYTES = 2L * 1024 * 1024; // 2 MB
    private static final byte[] PDF_MAGIC = "%PDF-".getBytes(StandardCharsets.US_ASCII);

    @Autowired
    private UploadedFileDao fileDao;

    @Autowired
    private UserDao userDao;

    @Value("${app.upload-dir}")
    private String uploadDir;

    // POST /api/files/upload   (multipart form field name: "file")
    @PostMapping("/upload")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> upload(@RequestParam("file") MultipartFile file, Authentication authentication)
            throws IOException {
        int userId = SecurityUtil.userId(authentication);

        // ---- validation: do not trust the browser, check everything ----
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose a PDF file");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("The file is too large. The maximum size is 2 MB.");
        }
        String originalName = cleanFileName(file.getOriginalFilename());
        if (!originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new BadRequestException("Only PDF files are allowed");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith(MediaType.APPLICATION_PDF_VALUE)) {
            throw new BadRequestException("Only PDF files are allowed");
        }
        byte[] bytes = file.getBytes();
        if (!startsWithPdfMagic(bytes)) {
            throw new BadRequestException("This file is not a real PDF");
        }

        // ---- save on disk with a random name ----
        Path folder = uploadFolder();
        Files.createDirectories(folder);
        String storedName = UUID.randomUUID() + ".pdf";
        Path target = folder.resolve(storedName).normalize();
        if (!target.startsWith(folder)) {
            throw new BadRequestException("Invalid file name");
        }
        Files.write(target, bytes);

        // ---- save details in MySQL; remove the previous resume of this user ----
        UserBean owner = userDao.findById(userId).orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        UploadedFileBean record = new UploadedFileBean();
        record.setOwner(owner);
        record.setOriginalName(originalName);
        record.setStoredName(storedName);
        record.setSizeBytes(bytes.length);
        record.setUploadedAt(LocalDateTime.now());
        UploadedFileBean saved;
        try {
            saved = fileDao.save(record);
        } catch (RuntimeException e) {
            Files.deleteIfExists(target); // do not leave an orphan file behind
            throw e;
        }
        List<UploadedFileBean> old = fileDao.findByUser_IdOrderByIdDesc(userId);
        for (UploadedFileBean previous : old) {
            if (previous.getId() != saved.getId()) {
                removeFromDisk(previous);
                fileDao.delete(previous);
            }
        }
        return describe(saved);
    }

    // GET /api/files/my-resume : details of my resume, or 204 No Content when I have none
    @GetMapping("/my-resume")
    public ResponseEntity<Map<String, Object>> myResume(Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        List<UploadedFileBean> mine = fileDao.findByUser_IdOrderByIdDesc(userId);
        if (mine.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(describe(mine.get(0)));
    }

    // GET /api/files/{id}/download  (add ?inline=true to open in the browser instead of downloading)
    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> download(@PathVariable("id") int id,
            @RequestParam(name = "inline", defaultValue = "false") boolean inline, Authentication authentication)
            throws IOException {
        int userId = SecurityUtil.userId(authentication);
        UploadedFileBean record = findMine(id, userId);
        Path path = uploadFolder().resolve(record.getStoredName()).normalize();
        if (!path.startsWith(uploadFolder()) || !Files.exists(path)) {
            throw new ResourceNotFoundException("The file is no longer available on the server");
        }
        byte[] content = Files.readAllBytes(path);
        ContentDisposition disposition = (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(record.getOriginalName(), StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(content);
    }

    // DELETE /api/files/{id}
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") int id, Authentication authentication) {
        int userId = SecurityUtil.userId(authentication);
        UploadedFileBean record = findMine(id, userId);
        removeFromDisk(record);
        fileDao.delete(record);
    }

    // ---------- helpers ----------

    private UploadedFileBean findMine(int id, int userId) {
        // Someone else's file is "not found", exactly like a file that does not exist.
        return fileDao.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("File not found with id " + id));
    }

    private Path uploadFolder() {
        return Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    private void removeFromDisk(UploadedFileBean record) {
        try {
            Path path = uploadFolder().resolve(record.getStoredName()).normalize();
            if (path.startsWith(uploadFolder())) {
                Files.deleteIfExists(path);
            }
        } catch (IOException e) {
            // The database row is still removed; a leftover file is harmless.
        }
    }

    // The stored (random) name is NOT sent to the browser.
    private Map<String, Object> describe(UploadedFileBean file) {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("id", file.getId());
        info.put("originalName", file.getOriginalName());
        info.put("sizeBytes", file.getSizeBytes());
        info.put("uploadedAt", file.getUploadedAt().toString());
        return info;
    }

    static boolean startsWithPdfMagic(byte[] bytes) {
        if (bytes == null || bytes.length < PDF_MAGIC.length) {
            return false;
        }
        for (int i = 0; i < PDF_MAGIC.length; i++) {
            if (bytes[i] != PDF_MAGIC[i]) {
                return false;
            }
        }
        return true;
    }

    // Remove any folder part and unusual characters from the name the browser sent.
    static String cleanFileName(String name) {
        if (name == null) {
            return "resume.pdf";
        }
        String justName = name.substring(Math.max(name.lastIndexOf('/'), name.lastIndexOf('\\')) + 1);
        justName = justName.replaceAll("[^A-Za-z0-9 ._-]", "_").trim();
        if (justName.length() > 100) {
            String ext = justName.toLowerCase(Locale.ROOT).endsWith(".pdf") ? ".pdf" : "";
            justName = justName.substring(0, 100 - ext.length()) + ext;
        }
        return justName.isEmpty() ? "resume.pdf" : justName;
    }

}
