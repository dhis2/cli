/**
 * Props passed by the Capture app to an enrollment page plugin
 * (enrollment dashboard / enrollment event pages).
 *
 * Source of truth: dhis2/capture-app
 *   src/core_modules/capture-core/components/Pages/common/EnrollmentPlugin/EnrollmentPlugin.tsx
 *   src/core_modules/capture-core/components/Pages/common/EnrollmentOverviewDomain/EnrollmentPageLayout/renderPageComponents/renderPageComponents.ts
 *
 * The plugin receives ids only - fetch any data/metadata it needs itself.
 */
export type EnrollmentPluginProps = {
    enrollmentId: string
    /** Tracked entity id */
    teiId: string
    orgUnitId: string
    programId?: string
    /** Set on enrollment event pages */
    programStageId?: string
    /** Set on enrollment event pages */
    eventId?: string
    /**
     * Navigate within Capture (react-router history.push), e.g.
     * navigate(`/?programId=${programId}&orgUnitId=${orgUnitId}`).
     * Scrolls to top unless scrollToTop is false.
     */
    navigate: (path: string, scrollToTop?: boolean) => void
}
