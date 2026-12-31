export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the bulb',
			width: 6,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'interval',
			label: 'Update interval (ms)',
			description: 'How often to ask the bulb for its state. 0 only asks after connecting and after each action.',
			width: 6,
			default: 0,
			min: 0,
			max: 3600_000,
		},
	]
}
