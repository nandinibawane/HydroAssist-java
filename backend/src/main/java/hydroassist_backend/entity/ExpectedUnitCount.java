package hydroassist_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "expected_unit_counts")
@IdClass(ExpectedUnitCountId.class)
public class ExpectedUnitCount {

    @Id
    @Column(name = "year_label")
    private String yearLabel;

    @Id
    @Column(name = "category")
    private String category;

    @Column(name = "n", nullable = false)
    private Integer count;

    public ExpectedUnitCount() {
    }

    public String getYearLabel() {
        return yearLabel;
    }

    public void setYearLabel(String yearLabel) {
        this.yearLabel = yearLabel;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Integer getCount() {
        return count;
    }

    public void setCount(Integer count) {
        this.count = count;
    }
}