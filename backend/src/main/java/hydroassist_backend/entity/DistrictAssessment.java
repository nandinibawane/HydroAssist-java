package hydroassist_backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "district_assessment")
@IdClass(DistrictAssessmentId.class)
public class DistrictAssessment {

    @Id
    @ManyToOne
    @JoinColumn(name = "unit_id")
    private AssessmentUnit unit;

    @Id
    @Column(name = "year_label")
    private String yearLabel;

    @ManyToOne
    @JoinColumn(name = "source_id", nullable = false)
    private DataSource dataSource;

    @Column(name = "recharge_monsoon_rainfall_ham")
    private BigDecimal rechargeMonsoonRainfallHam;

    @Column(name = "recharge_monsoon_other_ham")
    private BigDecimal rechargeMonsoonOtherHam;

    @Column(name = "recharge_nonmonsoon_rainfall_ham")
    private BigDecimal rechargeNonmonsoonRainfallHam;

    @Column(name = "recharge_nonmonsoon_other_ham")
    private BigDecimal rechargeNonmonsoonOtherHam;

    @Column(name = "recharge_total_ham")
    private BigDecimal rechargeTotalHam;

    @Column(name = "natural_discharges_ham")
    private BigDecimal naturalDischargesHam;

    @Column(name = "extractable_ham")
    private BigDecimal extractableHam;

    @Column(name = "extraction_irrigation_ham")
    private BigDecimal extractionIrrigationHam;

    @Column(name = "extraction_industrial_ham")
    private BigDecimal extractionIndustrialHam;

    @Column(name = "extraction_domestic_ham")
    private BigDecimal extractionDomesticHam;

    @Column(name = "extraction_total_ham")
    private BigDecimal extractionTotalHam;

    @Column(name = "domestic_allocation_ham")
    private BigDecimal domesticAllocationHam;

    @Column(name = "net_availability_future_ham")
    private BigDecimal netAvailabilityFutureHam;

    @Column(name = "stage_pct_reported")
    private BigDecimal stagePctReported;

    @Column(name = "stage_pct_computed")
    private BigDecimal stagePctComputed;

    @Column(name = "category_by_stage")
    private String categoryByStage;

    @Column(name = "allocation_target_year")
    private Integer allocationTargetYear;

    private Boolean verified;

    public DistrictAssessment() {
    }

    // Getters and setters
    public AssessmentUnit getUnit() { return unit; }
    public void setUnit(AssessmentUnit unit) { this.unit = unit; }

    public String getYearLabel() { return yearLabel; }
    public void setYearLabel(String yearLabel) { this.yearLabel = yearLabel; }

    public DataSource getDataSource() { return dataSource; }
    public void setDataSource(DataSource dataSource) { this.dataSource = dataSource; }

    public BigDecimal getRechargeMonsoonRainfallHam() { return rechargeMonsoonRainfallHam; }
    public void setRechargeMonsoonRainfallHam(BigDecimal value) { this.rechargeMonsoonRainfallHam = value; }

    public BigDecimal getRechargeMonsoonOtherHam() { return rechargeMonsoonOtherHam; }
    public void setRechargeMonsoonOtherHam(BigDecimal value) { this.rechargeMonsoonOtherHam = value; }

    public BigDecimal getRechargeNonmonsoonRainfallHam() { return rechargeNonmonsoonRainfallHam; }
    public void setRechargeNonmonsoonRainfallHam(BigDecimal value) { this.rechargeNonmonsoonRainfallHam = value; }

    public BigDecimal getRechargeNonmonsoonOtherHam() { return rechargeNonmonsoonOtherHam; }
    public void setRechargeNonmonsoonOtherHam(BigDecimal value) { this.rechargeNonmonsoonOtherHam = value; }

    public BigDecimal getRechargeTotalHam() { return rechargeTotalHam; }
    public void setRechargeTotalHam(BigDecimal value) { this.rechargeTotalHam = value; }

    public BigDecimal getNaturalDischargesHam() { return naturalDischargesHam; }
    public void setNaturalDischargesHam(BigDecimal value) { this.naturalDischargesHam = value; }

    public BigDecimal getExtractableHam() { return extractableHam; }
    public void setExtractableHam(BigDecimal value) { this.extractableHam = value; }

    public BigDecimal getExtractionIrrigationHam() { return extractionIrrigationHam; }
    public void setExtractionIrrigationHam(BigDecimal value) { this.extractionIrrigationHam = value; }

    public BigDecimal getExtractionIndustrialHam() { return extractionIndustrialHam; }
    public void setExtractionIndustrialHam(BigDecimal value) { this.extractionIndustrialHam = value; }

    public BigDecimal getExtractionDomesticHam() { return extractionDomesticHam; }
    public void setExtractionDomesticHam(BigDecimal value) { this.extractionDomesticHam = value; }

    public BigDecimal getExtractionTotalHam() { return extractionTotalHam; }
    public void setExtractionTotalHam(BigDecimal value) { this.extractionTotalHam = value; }

    public BigDecimal getDomesticAllocationHam() { return domesticAllocationHam; }
    public void setDomesticAllocationHam(BigDecimal value) { this.domesticAllocationHam = value; }

    public BigDecimal getNetAvailabilityFutureHam() { return netAvailabilityFutureHam; }
    public void setNetAvailabilityFutureHam(BigDecimal value) { this.netAvailabilityFutureHam = value; }

    public BigDecimal getStagePctReported() { return stagePctReported; }
    public void setStagePctReported(BigDecimal value) { this.stagePctReported = value; }

    public BigDecimal getStagePctComputed() { return stagePctComputed; }
    public void setStagePctComputed(BigDecimal value) { this.stagePctComputed = value; }

    public String getCategoryByStage() { return categoryByStage; }
    public void setCategoryByStage(String categoryByStage) { this.categoryByStage = categoryByStage; }

    public Integer getAllocationTargetYear() { return allocationTargetYear; }
    public void setAllocationTargetYear(Integer allocationTargetYear) { this.allocationTargetYear = allocationTargetYear; }

    public Boolean getVerified() { return verified; }
    public void setVerified(Boolean verified) { this.verified = verified; }
}