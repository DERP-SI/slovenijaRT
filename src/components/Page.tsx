import { useTheme } from '@emotion/react'
import { ReactNode } from '@tanstack/react-router'

export function Page({ children }: { children: ReactNode }) {
    const theme = useTheme()

    return (
        <div
            style={{
                height: '100vh',
                width: '100vw',
                position: 'fixed',
                top: 0,
                left: 0,
                overflow: 'auto',
                background: theme.palette.background.default,
            }}
        >
            {children}
        </div>
    )
}
