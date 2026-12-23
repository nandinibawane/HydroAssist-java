package hydroassist_backend.repository;

import hydroassist_backend.entity.ExpectedUnitCount;
import hydroassist_backend.entity.ExpectedUnitCountId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpectedUnitCountRepository
        extends JpaRepository<ExpectedUnitCount, ExpectedUnitCountId> {

    List<ExpectedUnitCount> findByYearLabel(String yearLabel);

    List<ExpectedUnitCount> findByCategory(String category);
}