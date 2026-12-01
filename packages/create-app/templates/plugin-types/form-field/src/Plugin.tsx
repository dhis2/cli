import i18n from '@dhis2/d2-i18n'
import { Button, InputField } from '@dhis2/ui'
import React, { FC } from 'react'
import type { FormFieldPluginProps } from './types/plugin'

/**
 * The alias this plugin writes to. Map it to a data element or attribute in
 * the Tracker Plugin Configurator ("Field mapping").
 */
export const FIELD_ALIAS = 'generatedId'

const generateId = () =>
    `ID-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

const Plugin: FC<FormFieldPluginProps> = ({
    fieldsMetadata,
    values,
    errors,
    formSubmitted,
    viewMode,
    setFieldValue,
}) => {
    const metadata = fieldsMetadata[FIELD_ALIAS]

    if (!metadata) {
        return (
            <span>
                {i18n.t('Field alias "{{alias}}" is not configured', {
                    alias: FIELD_ALIAS,
                })}
            </span>
        )
    }

    const value: string = values[FIELD_ALIAS] ?? ''
    const fieldErrors = errors[FIELD_ALIAS] ?? []
    const showError = formSubmitted && fieldErrors.length > 0
    const readOnly = viewMode || metadata.disabled

    return (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
            <InputField
                label={metadata.formName || metadata.name}
                required={metadata.compulsory}
                value={value}
                disabled
                error={showError}
                validationText={showError ? fieldErrors.join(', ') : undefined}
            />
            {!readOnly && (
                <Button
                    small
                    onClick={() =>
                        setFieldValue({
                            fieldId: FIELD_ALIAS,
                            value: generateId(),
                            options: { touched: true },
                        })
                    }
                >
                    {value ? i18n.t('Regenerate') : i18n.t('Generate ID')}
                </Button>
            )}
        </div>
    )
}

export default Plugin
