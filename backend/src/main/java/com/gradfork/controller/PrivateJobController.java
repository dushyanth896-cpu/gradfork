package com.gradfork.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.gradfork.bean.PrivateJobBean;
import com.gradfork.dao.PrivateJobDao;
import com.gradfork.exception.ResourceNotFoundException;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/private-jobs")
public class PrivateJobController {

	@Autowired
	private PrivateJobDao dao;

	// GET all
	@GetMapping
	public List<PrivateJobBean> getAll() {
		return dao.findAll();
	}

	// GET one by id
	@GetMapping("/{id}")
	public PrivateJobBean getById(@PathVariable("id") int id) {
		Optional<PrivateJobBean> found = dao.findById(id);
		if (found.isPresent()) {
			return found.get();
		} else {
			throw new ResourceNotFoundException("Private job not found with id " + id);
		}
	}

	// POST - add a new record
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public PrivateJobBean add(@Valid @RequestBody PrivateJobBean bean) {
		bean.setId(0); // make sure a new row is created
		return dao.save(bean);
	}

	// PUT - update an existing record
	@PutMapping("/{id}")
	public PrivateJobBean update(@PathVariable("id") int id, @Valid @RequestBody PrivateJobBean bean) {
		Optional<PrivateJobBean> found = dao.findById(id);
		if (found.isPresent()) {
			bean.setId(id);
			return dao.save(bean);
		} else {
			throw new ResourceNotFoundException("Private job not found with id " + id);
		}
	}

	// DELETE - remove a record
	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable("id") int id) {
		if (dao.existsById(id)) {
			dao.deleteById(id);
		} else {
			throw new ResourceNotFoundException("Private job not found with id " + id);
		}
	}

}
