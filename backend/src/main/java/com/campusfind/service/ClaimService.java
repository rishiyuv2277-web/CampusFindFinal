
package com.campusfind.service;

import com.campusfind.model.ClaimRequest;
import com.campusfind.model.ItemReport;
import com.campusfind.model.Student;
import com.campusfind.repository.ClaimRequestRepository;
import com.campusfind.repository.ItemReportRepository;
import com.campusfind.web.ApiDtos;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ClaimService {

    private final ClaimRequestRepository claims;
    private final ItemReportRepository reports;

    public ClaimService(
            ClaimRequestRepository claims,
            ItemReportRepository reports
    ) {
        this.claims = claims;
        this.reports = reports;
    }

    // Show claims only for found-item reports owned by this student.
    public List<ClaimRequest> list(Student student) {

        List<String> reportIds = reports
                .findByReporterIdOrderByCreatedAtDesc(student.getId())
                .stream()
                .filter(report -> "found".equals(report.getType()))
                .map(ItemReport::getId)
                .toList();

        if (reportIds.isEmpty()) {
            return List.of();
        }

        return claims.findByReportIdInOrderByCreatedAtDesc(reportIds);
    }

    @Transactional
    public ClaimRequest create(
            ApiDtos.ClaimRequestDto dto,
            Student student
    ) {
        ItemReport report = reports.findById(dto.reportId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Report not found."
                ));

        if (!"found".equals(report.getType())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Claims can only be made against found items."
            );
        }

        if (report.getReporterId().equals(student.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot claim an item that you reported as found."
            );
        }

        if ("returned".equals(report.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This item has already been returned."
            );
        }

        ClaimRequest claim = new ClaimRequest(
                "CL-" + UUID.randomUUID().toString()
                        .substring(0, 8).toUpperCase(),
                report.getId(),
                student.getName(),
                student.getEmail(),
                dto.secretDetail().trim(),
                dto.message()
        );

        report.setStatus("under-review");
        reports.save(report);

        return claims.save(claim);
    }

    @Transactional
    public ClaimRequest setStatus(
            String id,
            String status,
            Student student
    ) {

        if (!List.of("approved", "declined").contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be approved or declined."
            );
        }

        ClaimRequest claim = claims.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Claim not found."
                ));

        ItemReport report = reports.findById(claim.getReportId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Related item report not found."
                ));

        // Only the student who reported this found item can decide.
        if (!report.getReporterId().equals(student.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to decide this claim."
            );
        }

        if (!"pending".equals(claim.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This claim has already been decided."
            );
        }

        claim.setStatus(status);

        if ("approved".equals(status)) {
            report.setStatus("returned");
        } else if (!claims.existsByReportIdAndStatus(
                report.getId(), "pending"
        )) {
            // No pending claims remain after this rejection.
            report.setStatus("found");
        }

        reports.save(report);

        return claims.save(claim);
    }
}
