package hydroassist_backend.repository;

import hydroassist_backend.entity.AssessmentUnit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface AssessmentUnitRepository
        extends JpaRepository<AssessmentUnit, Long> {

    Optional<AssessmentUnit> findByUnitKey(String unitKey);

    List<AssessmentUnit> findByUnitLevel(String unitLevel);

    List<AssessmentUnit> findByParentId(Long parentId);
    

}