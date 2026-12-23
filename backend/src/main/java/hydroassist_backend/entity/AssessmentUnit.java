package hydroassist_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "assessment_unit")
public class AssessmentUnit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "unit_key", nullable = false, unique = true)
    private String unitKey;

    @Column(name = "unit_level", nullable = false)
    private String unitLevel;

    @Column(nullable = false)
    private String name;

    @Column(name = "source_name")
    private String sourceName;

    @ManyToOne
    @JoinColumn(name = "parent_id")
    private AssessmentUnit parent;

    public AssessmentUnit() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUnitKey() {
        return unitKey;
    }

    public void setUnitKey(String unitKey) {
        this.unitKey = unitKey;
    }

    public String getUnitLevel() {
        return unitLevel;
    }

    public void setUnitLevel(String unitLevel) {
        this.unitLevel = unitLevel;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSourceName() {
        return sourceName;
    }

    public void setSourceName(String sourceName) {
        this.sourceName = sourceName;
    }

    public AssessmentUnit getParent() {
        return parent;
    }

    public void setParent(AssessmentUnit parent) {
        this.parent = parent;
    }
}