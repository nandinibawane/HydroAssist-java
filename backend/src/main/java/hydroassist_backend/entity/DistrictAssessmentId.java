package hydroassist_backend.entity;

import java.io.Serializable;
import java.util.Objects;

public class DistrictAssessmentId implements Serializable {

    private Long unit;
    private String yearLabel;

    public DistrictAssessmentId() {
    }

    public DistrictAssessmentId(Long unit, String yearLabel) {
        this.unit = unit;
        this.yearLabel = yearLabel;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;

        if (!(obj instanceof DistrictAssessmentId)) {
            return false;
        }

        DistrictAssessmentId that = (DistrictAssessmentId) obj;

        return Objects.equals(unit, that.unit)
                && Objects.equals(yearLabel, that.yearLabel);
    }

    @Override
    public int hashCode() {
        return Objects.hash(unit, yearLabel);
    }
}