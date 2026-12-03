/**
 * Props passed by the Capture app to a bulk data entry plugin
 * (launched from the working list / search page).
 *
 * Source of truth: dhis2/capture-app
 *   src/core_modules/capture-core/components/BulkDataEntry/BulkDataEntryPlugin/BulkDataEntryPlugin.types.ts
 *
 * Capture sizes the plugin to fill the available space (width and height).
 */
export type BulkDataEntryPluginProps = {
    /** Key of the bulk data entry configuration this plugin was launched with */
    configKey: string
    /** Optional key of data stored for this configuration */
    dataKey?: string
    /**
     * Call when the user is done. Capture closes the plugin and clears the
     * active configuration. Returns a promise - await it before cleaning up.
     */
    onComplete: () => Promise<void>
    /**
     * Call to leave the plugin without finishing. Capture returns to the
     * working list / search page and keeps the session so it can be resumed.
     */
    onDefer: () => void
    /** Tracked entities selected in the working list, if any */
    trackedEntityIds?: string[]
}
