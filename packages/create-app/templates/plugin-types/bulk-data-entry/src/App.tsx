/**
 * Local development harness - NOT loaded by Capture.
 *
 * Renders Plugin.tsx with mocked props shaped like the ones Capture passes.
 */
import React, { FC, useState } from 'react'
import classes from './App.module.css'
import Plugin from './Plugin'

const mockTrackedEntityIds = ['a1B2c3D4e5F', 'g6H7i8J9k0L', 'm1N2o3P4q5R']

const App: FC = () => {
    const [log, setLog] = useState<string[]>([])

    const record = (line: string) => {
        console.log(line)
        setLog((prev) => [...prev, line])
    }

    return (
        <div className={classes.harness}>
            <h2>Bulk data entry plugin harness</h2>
            <div className={classes.pluginFrame}>
                <Plugin
                    configKey="my-bulk-config"
                    trackedEntityIds={mockTrackedEntityIds}
                    onComplete={async () => record('onComplete()')}
                    onDefer={() => record('onDefer()')}
                />
            </div>
            <div className={classes.log}>
                {log.join('\n') || 'No calls yet'}
            </div>
        </div>
    )
}

export default App
