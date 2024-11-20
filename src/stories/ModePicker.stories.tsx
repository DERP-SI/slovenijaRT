import { useArgs } from '@storybook/preview-api'

import ModePicker from 'src/components/ModePicker'

export default {
    component: ModePicker,
}

export const Default = {
    render: function Component(args) {
        const [, setArgs] = useArgs()

        const onChange = (value) => {
            setArgs({ modes: value })
        }

        return <ModePicker {...args} onChange={onChange} />
    },
    args: {
        modes: ['TRANSIT'],
    },
}
