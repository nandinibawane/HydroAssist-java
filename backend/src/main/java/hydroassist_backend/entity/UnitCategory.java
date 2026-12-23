package hydroassist_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "unit_category")
@IdClass(UnitCategoryId.class)
public class UnitCategory {

    @Id
    @ManyToOne
    @JoinColumn(name = "unit_id")
    private AssessmentUnit unit;

    @Id
    @Column(name = "year_label")
    private String yearLabel;

    @ManyToOne
    @JoinColumn(name = "source_id")
    private DataSource dataSource;

    @Column(nullable = false)
    private String category;

    @Column(name = "serial_in_source")
    private Integer serialInSource;

    private Boolean verified;

    public UnitCategory() {
    }

    // Getters and setters
    public AssessmentUnit getUnit() { return unit; }
    public void setUnit(AssessmentUnit unit) { this.unit = unit; }

    public String getYearLabel() { return yearLabel; }
    public void setYearLabel(String yearLabel) { this.yearLabel = yearLabel; }

    public DataSource getDataSource() { return dataSource; }
    public void setDataSource(DataSource dataSource) { this.dataSource = dataSource; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Integer getSerialInSource() { return serialInSource; }
    public void setSerialInSource(Integer serialInSource) { this.serialInSource = serialInSource; }

    public Boolean getVerified() { return verified; }
    public void setVerified(Boolean verified) { this.verified = verified; }
}