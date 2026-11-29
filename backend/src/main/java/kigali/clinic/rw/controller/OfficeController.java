package kigali.clinic.rw.controller;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import kigali.clinic.rw.domain.Office;
import kigali.clinic.rw.service.AppointmentService;
import kigali.clinic.rw.service.OfficeService;

@RestController
@RequestMapping("/api/offices")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class OfficeController {

    private final OfficeService officeService;

    private final AppointmentService appointmentService;

    public OfficeController(OfficeService officeService, AppointmentService appointmentService) {
        this.officeService = officeService;
        this.appointmentService = appointmentService;
    }

    @PostMapping("/save")
    public ResponseEntity<?> save(@RequestBody Office office) {
        return new ResponseEntity<>(officeService.saveOffice(office), HttpStatus.CREATED);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Office>> all() {
        return ResponseEntity.ok(officeService.getAllOffices());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> byId(@PathVariable UUID id) {
        Optional<Office> o = officeService.getOfficeById(id);
        if (o.isEmpty()) {
            return new ResponseEntity<>("Office not found", HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok(o.get());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody Office o) {
        return ResponseEntity.ok(officeService.updateOffice(id, o));
    }

    @DeleteMapping(value = "/{officeNumber}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> deleteoffice(@PathVariable int officeNumber) {
        String returnMessage = officeService.deleteOffice(officeNumber);
        if (returnMessage.contains("Office not found")) {
            return new ResponseEntity<>(returnMessage, HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok(returnMessage);
    }

    @GetMapping("/busiest")
    public ResponseEntity<?> busiest() {
        return appointmentService.getBusiestOffice()
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.ok("No appointments yet"));
    }
}