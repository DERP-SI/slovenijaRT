import { ReactNode } from '@tanstack/react-router'

export function Page({ children }: { children: ReactNode }) {
    return (
        <div
            style={{
                height: '100vh',
                width: '100vw',
                position: 'fixed',
                top: 0,
                left: 0,
                overflow: 'auto',
                backgroundColor: 'white',

            }}
        >
            {children}
        </div>
    )
}
