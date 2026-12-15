package com.gradfork.exception;

// Thrown when a record with the given ID does not exist in the database.
public class ResourceNotFoundException extends RuntimeException {

	public ResourceNotFoundException(String message) {
		super(message);
	}

}
