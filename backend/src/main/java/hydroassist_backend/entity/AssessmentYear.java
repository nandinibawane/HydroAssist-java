
package hydroassist_backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

@Entity
@Table(name = "assessment_year")
public class AssessmentYear {

    @Id
    @Column(name = "year_label")
    private String yearLabel;

    private Boolean hasDistrict;
    private Boolean hasTaluka;

    private Boolean districtVerified;
    private Boolean talukaVerified;

    private Integer districtCount;
    private Integer unitCount;

    private String note;

    public AssessmentYear() {
    }

    public String getYearLabel() {
        return yearLabel;
    }

    public void setYearLabel(String yearLabel) {
        this.yearLabel = yearLabel;
    }

    public Boolean getHasDistrict() {
    return hasDistrict;
}

public void setHasDistrict(Boolean hasDistrict) {
    this.hasDistrict = hasDistrict;
}

public Boolean getHasTaluka() {
    return hasTaluka;
}

public void setHasTaluka(Boolean hasTaluka) {
    this.hasTaluka = hasTaluka;
}

public Boolean getDistrictVerified() {
    return districtVerified;
}

public void setDistrictVerified(Boolean districtVerified) {
    this.districtVerified = districtVerified;
}

public Boolean getTalukaVerified() {
    return talukaVerified;
}

public void setTalukaVerified(Boolean talukaVerified) {
    this.talukaVerified = talukaVerified;
}

public Integer getDistrictCount() {
    return districtCount;
}

public void setDistrictCount(Integer districtCount) {
    this.districtCount = districtCount;
}

public Integer getUnitCount() {
    return unitCount;
}

public void setUnitCount(Integer unitCount) {
    this.unitCount = unitCount;
}

public String getNote() {
    return note;
}

public void setNote(String note) {
    this.note = note;
}
}
