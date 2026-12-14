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

export type Icon = {
    name?: string
    color?: string
}

export type Option = {
    code: string
    value: string | number | boolean
    text: string
    description?: string
    icon?: Icon
    attributes?: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type OptionSet = {
    options: Option[]
    inputType: 'dropdown' | 'verticalRadiobuttons' | 'horizontalRadiobuttons'
    viewType?: 'ICON' | 'ICON_WITH_COLOR'
    emptyText?: string
    attributes?: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type Unique = {
    generatable: boolean
    scope: 'entireSystem' | 'organisationUnit'
}

export type SearchOperator =
    | 'LIKE'
    | 'SW'
    | 'EW'
    | 'EQ'
    | 'RANGE'
    | 'GE'
    | 'LE'
    | 'NULL'
    | '!NULL'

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
    optionSet?: OptionSet
    icon?: Icon
    unique?: Unique
    /** Custom attributes mapped in the configurator, keyed by plugin-side name */
    attributes?: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
    inherit?: boolean
    minCharactersToSearch?: number
    searchOperator?: SearchOperator
    allowFutureDate?: boolean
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

/**
 * Form-level values that aren't data elements. Only the ones the current form
 * has can be set: see "What each page exposes" in the Capture form field
 * plugin docs. `orgUnit` and `scheduledAt` need Capture 107.10.1 or later.
 */
export type ContextFieldId =
    | 'orgUnit'
    | 'enrolledAt'
    | 'occurredAt'
    | 'scheduledAt'
    | 'geometry'

/** The `orgUnit` context value: an object, not an id */
export type OrgUnitValue = {
    id: string
    name: string
    path?: string
}

/**
 * Field values keyed by alias, plus the context values the form has
 * (`orgUnit`, `enrolledAt`, `occurredAt`, `scheduledAt`, `geometry`).
 */
export type FormFieldValues = {
    /** The org unit set in the form: the one the record is saved under */
    orgUnit?: OrgUnitValue
    [alias: string]: any // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type SetContextFieldValueProps = {
    fieldId: ContextFieldId
    value: any // eslint-disable-line @typescript-eslint/no-explicit-any
}

/**
 * Ids of the record being edited, from Capture 107.10.1. Which ones are set
 * depends on the page: see "What each page exposes" in the Capture form field
 * plugin docs. All are undefined when registering a tracked entity without a
 * program.
 */
export type FormFieldPluginContextIds = {
    /**
     * The enrollment owner: the org unit the tracked entity currently belongs
     * to. Undefined on event programs and before an enrollment exists. For
     * the org unit set in the form, use `values.orgUnit?.id`.
     */
    ownerOrgUnitId?: string
    programId?: string
    programStageId?: string
    enrollmentId?: string
    eventId?: string
    teiId?: string
}

export type FormFieldPluginProps = FormFieldPluginContextIds & {
    /**
     * @deprecated The org unit selected in Capture's top bar (Capture's
     * URL). It can be undefined. It will be removed in a future major
     * version. Use `values.orgUnit?.id` for the org unit in the form, or
     * `ownerOrgUnitId` for the enrollment owner.
     */
    orgUnitId?: string
    fieldsMetadata: FieldsMetadata
    values: FormFieldValues
    errors: Record<string, string[]>
    warnings: Record<string, string[]>
    formSubmitted: boolean
    /** true when the form is shown read-only */
    viewMode: boolean
    setFieldValue: (props: SetFieldValueProps) => void
    setContextFieldValue: (props: SetContextFieldValueProps) => void
}
