package hydroassist_backend.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "expected_state_total")
public class ExpectedStateTotal {

    @Id
    @Column(name = "year_label")
    private String yearLabel;

    @Column(name = "recharge_bcm")
    private BigDecimal rechargeBcm;

    @Column(name = "extractable_bcm")
    private BigDecimal extractableBcm;

    @Column(name = "extraction_bcm")
    private BigDecimal extractionBcm;

    @Column(name = "stage_pct")
    private BigDecimal stagePct;

    @Column(name = "source_note")
    private String sourceNote;

    public ExpectedStateTotal() {
    }

    public String getYearLabel() {
        return yearLabel;
    }

    public void setYearLabel(String yearLabel) {
        this.yearLabel = yearLabel;
    }

    public BigDecimal getRechargeBcm() {
        return rechargeBcm;
    }

    public void setRechargeBcm(BigDecimal rechargeBcm) {
        this.rechargeBcm = rechargeBcm;
    }

    public BigDecimal getExtractableBcm() {
        return extractableBcm;
    }

    public void setExtractableBcm(BigDecimal extractableBcm) {
        this.extractableBcm = extractableBcm;
    }

    public BigDecimal getExtractionBcm() {
        return extractionBcm;
    }

    public void setExtractionBcm(BigDecimal extractionBcm) {
        this.extractionBcm = extractionBcm;
    }

    public BigDecimal getStagePct() {
        return stagePct;
    }

    public void setStagePct(BigDecimal stagePct) {
        this.stagePct = stagePct;
    }

    public String getSourceNote() {
        return sourceNote;
    }

    public void setSourceNote(String sourceNote) {
        this.sourceNote = sourceNote;
    }
}