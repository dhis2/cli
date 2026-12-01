/**
 * Props passed by the Capture app to a form field plugin.
 *
 * Source of truth: dhis2/capture-app
 *   src/core_modules/capture-core/components/D2Form/FormFieldPlugin/FormFieldPlugin.types.ts
 *   (`ComponentProps` and `FormattedPluginFormFieldMetadata`)
 *
 * All keys below are the *aliases* (plugin-side field ids) you map in the
 * Tracker Plugin Configurator, not the data element / attribute ids.
 */

export type FieldValueOptions = {
    valid?: boolean
    touched?: boolean
    error?: string
}

export type FieldMetadata = {
    name: string
    shortName: string
    code: string
    formName: string
    compulsory: boolean
    description: string
    /** DHIS2 value type, e.g. 'TEXT', 'NUMBER', 'BOOLEAN', 'DATE', 'ORGANISATION_UNIT' */
    type: string
    disabled: boolean
    displayInForms: boolean
    displayInReports: boolean
    searchable?: boolean
    url?: string
    optionSet?: any // eslint-disable-line @typescript-eslint/no-explicit-any
    icon?: any // eslint-disable-line @typescript-eslint/no-explicit-any
    unique?: any // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Custom attributes mapped in the configurator, keyed by plugin-side name */
    attributes?: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type FieldsMetadata = Record<string, FieldMetadata>

export type SetFieldValueProps = {
    /** Must be one of the aliases configured for this plugin, otherwise Capture rejects it */
    fieldId: string
    /**
     * Value format depends on the field's value type. Note that BOOLEAN and
     * TRUE_ONLY take the strings 'true' / 'false', and NUMBER takes a string.
     */
    value: any // eslint-disable-line @typescript-eslint/no-explicit-any
    options?: FieldValueOptions
}

export type ContextFieldId = 'geometry' | 'occurredAt' | 'enrolledAt'

export type SetContextFieldValueProps = {
    fieldId: ContextFieldId
    value: any // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type FormFieldPluginProps = {
    orgUnitId: string
    fieldsMetadata: FieldsMetadata
    values: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
    errors: Record<string, string[]>
    warnings: Record<string, string[]>
    formSubmitted: boolean
    /** true when the form is shown read-only */
    viewMode: boolean
    setFieldValue: (props: SetFieldValueProps) => void
    setContextFieldValue: (props: SetContextFieldValueProps) => void
}
