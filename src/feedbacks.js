import { combineRgb } from '@companion-module/base'

const WHITE = combineRgb(255, 255, 255)
export const OFF_STYLE = { color: WHITE, bgcolor: combineRgb(255, 0, 0) }
export const ON_STYLE = { color: WHITE, bgcolor: combineRgb(0, 255, 0) }

export function getFeedbacks(instance) {
	return {
		powerState: {
			type: 'boolean',
			name: 'Bulb is on or off',
			defaultStyle: OFF_STYLE,
			options: [
				{
					type: 'dropdown',
					id: 'option',
					label: 'State',
					default: 1,
					choices: [
						{ id: 0, label: 'Off' },
						{ id: 1, label: 'On' },
					],
				},
			],
			callback: ({ options }) => instance.device?.state?.on === (options.option === 1),
		},
	}
}
