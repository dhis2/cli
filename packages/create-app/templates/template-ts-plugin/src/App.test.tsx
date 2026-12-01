import { CustomDataProvider } from '@dhis2/app-runtime'
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

it('renders the plugin harness without crashing', () => {
    const container = document.createElement('div')
    const root = createRoot(container)
    root.render(
        <CustomDataProvider data={{}}>
            <App />
        </CustomDataProvider>
    )
    root.unmount()
})
