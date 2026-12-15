package com.gradfork.bean;

import java.time.LocalDateTime;

import jakarta.persistence.*;

// Information about an uploaded resume. The PDF itself is stored on disk (see FileController).
@Entity
@Table(name = "uploaded_files")
public class UploadedFileBean {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserBean user;

    // Name the student uploaded (cleaned). Only used for display and download name.
    @Column(nullable = false, length = 150)
    private String originalName;

    // Random name used on disk, so a user-supplied name can never point to another folder.
    @Column(nullable = false, unique = true, length = 100)
    private String storedName;

    @Column(nullable = false)
    private long sizeBytes;

    @Column(nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    public void setOwner(UserBean user) {
        this.user = user;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getOriginalName() {
        return originalName;
    }

    public void setOriginalName(String originalName) {
        this.originalName = originalName;
    }

    public String getStoredName() {
        return storedName;
    }

    public void setStoredName(String storedName) {
        this.storedName = storedName;
    }

    public long getSizeBytes() {
        return sizeBytes;
    }

    public void setSizeBytes(long sizeBytes) {
        this.sizeBytes = sizeBytes;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

}
