package hydroassist_backend.repository;

import hydroassist_backend.entity.DataSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DataSourceRepository
        extends JpaRepository<DataSource, Long> {

}