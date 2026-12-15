package com.gradfork.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.gradfork.bean.GovernmentJobBean;
import com.gradfork.dao.GovernmentJobDao;
import com.gradfork.exception.ResourceNotFoundException;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/government-jobs")
public class GovernmentJobController {

	@Autowired
	private GovernmentJobDao dao;

	// GET all
	@GetMapping
	public List<GovernmentJobBean> getAll() {
		return dao.findAll();
	}

	// GET one by id
	@GetMapping("/{id}")
	public GovernmentJobBean getById(@PathVariable("id") int id) {
		Optional<GovernmentJobBean> found = dao.findById(id);
		if (found.isPresent()) {
			return found.get();
		} else {
			throw new ResourceNotFoundException("Government job not found with id " + id);
		}
	}

	// POST - add a new record
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public GovernmentJobBean add(@Valid @RequestBody GovernmentJobBean bean) {
		bean.setId(0); // make sure a new row is created
		return dao.save(bean);
	}

	// PUT - update an existing record
	@PutMapping("/{id}")
	public GovernmentJobBean update(@PathVariable("id") int id, @Valid @RequestBody GovernmentJobBean bean) {
		Optional<GovernmentJobBean> found = dao.findById(id);
		if (found.isPresent()) {
			bean.setId(id);
			return dao.save(bean);
		} else {
			throw new ResourceNotFoundException("Government job not found with id " + id);
		}
	}

	// DELETE - remove a record
	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable("id") int id) {
		if (dao.existsById(id)) {
			dao.deleteById(id);
		} else {
			throw new ResourceNotFoundException("Government job not found with id " + id);
		}
	}

}
