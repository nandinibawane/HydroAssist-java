
package hydroassist_backend.repository;

import hydroassist_backend.entity.DistrictAssessment;
import hydroassist_backend.entity.DistrictAssessmentId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DistrictAssessmentRepository
        extends JpaRepository<DistrictAssessment, DistrictAssessmentId> {

    List<DistrictAssessment> findByYearLabel(String yearLabel);

    List<DistrictAssessment> findByCategoryByStage(String categoryByStage);

    Optional<DistrictAssessment> findByUnit_UnitKeyAndYearLabel(
            String unitKey, String yearLabel);

    @Query("""
        SELECT da
        FROM DistrictAssessment da
        JOIN FETCH da.unit u
        WHERE u.unitKey = :unitKey
        ORDER BY da.yearLabel ASC
    """)
    List<DistrictAssessment> findDistrictTrends(
            @Param("unitKey") String unitKey);
}
