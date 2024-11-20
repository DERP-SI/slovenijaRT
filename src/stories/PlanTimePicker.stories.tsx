import { useArgs } from '@storybook/preview-api'

import PlanTimePicker from 'src/components/PlanTimePicker'

export default {
    component: PlanTimePicker,
}

export const Default = {
    render: function Component(args) {
        const [, setArgs] = useArgs()

        const onChange = (value) => {
            setArgs({ value })
        }

        return <PlanTimePicker {...args} onChange={onChange} />
    },
    args: {
        value: {
            isNow: true,
            datetime: undefined,
            departureOrArrival: 'DEPART',
        },
    },
}
