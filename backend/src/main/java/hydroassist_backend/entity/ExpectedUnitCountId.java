package hydroassist_backend.entity;

import java.io.Serializable;
import java.util.Objects;

public class ExpectedUnitCountId implements Serializable {

    private String yearLabel;
    private String category;

    public ExpectedUnitCountId() {
    }

    public ExpectedUnitCountId(String yearLabel, String category) {
        this.yearLabel = yearLabel;
        this.category = category;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (!(obj instanceof ExpectedUnitCountId)) return false;

        ExpectedUnitCountId that = (ExpectedUnitCountId) obj;

        return Objects.equals(yearLabel, that.yearLabel)
                && Objects.equals(category, that.category);
    }

    @Override
    public int hashCode() {
        return Objects.hash(yearLabel, category);
    }
}