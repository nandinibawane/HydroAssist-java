package hydroassist_backend.repository;
import java.util.List;
import hydroassist_backend.entity.AssessmentYear;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AssessmentYearRepository
        extends JpaRepository<AssessmentYear, String> {
            List<AssessmentYear> findByHasTalukaTrue();
        
}