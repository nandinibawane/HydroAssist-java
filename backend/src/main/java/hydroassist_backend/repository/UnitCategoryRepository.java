
package hydroassist_backend.repository;

import hydroassist_backend.entity.UnitCategory;
import hydroassist_backend.entity.UnitCategoryId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UnitCategoryRepository
        extends JpaRepository<UnitCategory, UnitCategoryId> {

    List<UnitCategory> findByYearLabel(String yearLabel);

    List<UnitCategory> findByCategory(String category);
}
