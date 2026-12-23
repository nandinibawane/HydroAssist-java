package hydroassist_backend.repository;

import hydroassist_backend.entity.ExpectedStateTotal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExpectedStateTotalRepository
        extends JpaRepository<ExpectedStateTotal, String> {

}
