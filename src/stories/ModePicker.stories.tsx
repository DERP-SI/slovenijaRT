import { useArgs } from '@storybook/preview-api'

import ModePicker from 'src/components/ModePicker'

export default {
    component: ModePicker,
}

export const Default = {
    render: function Component(args) {
        const [, setArgs] = useArgs()

        return <ModePicker value={args.value} setValue={value => setArgs({ value: value })} />
    },
    args: {
        value: ['TRANSIT'],
    },
}
