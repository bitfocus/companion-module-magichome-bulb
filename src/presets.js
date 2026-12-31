import { combineRgb } from '@companion-module/base'
import { OFF_STYLE, ON_STYLE } from './feedbacks.js'
import { PATTERNS } from './patterns.js'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

export function getPresets() {
	const button = (name, text, size, down, { up = [], feedbacks = [], bgcolor = BLACK } = {}) => ({
		type: 'simple',
		name,
		style: { text, size, color: WHITE, bgcolor },
		steps: [{ down: [down], up }],
		feedbacks,
	})
	const action = (actionId, options = {}) => ({ actionId, options })
	const isOff = { feedbackId: 'powerState', options: { option: 0 }, style: OFF_STYLE }
	const isOn = { feedbackId: 'powerState', options: { option: 1 }, style: ON_STYLE }
	const colour = (name, color) => button(name, '', 18, action('colorPicker', { color }), { bgcolor: color })
	const template = (name, text, variableName, startupValue, down) => ({
		...button(name, text, 14, down),
		localVariables: [{ variableType: 'simple', variableName, startupValue }],
	})

	const presets = {
		powerOn: button('Power On', 'Power\\nON', 18, action('powerOn'), { feedbacks: [isOn] }),
		powerOff: button('Power Off', 'Power\\nOFF', 18, action('powerOff'), { feedbacks: [isOff] }),
		powerToggle: button('Power Toggle', 'Power\\nTOGGLE', 18, action('powerToggle'), { feedbacks: [isOff, isOn] }),
		brightnessUp: button('Brightness Up (hold)', 'Brightness Up', 14, action('brightnessUp', { rate: 50 }), {
			up: [action('brightnessUpStop')],
		}),
		brightnessDown: button('Brightness Down (hold)', 'Brightness Down', 14, action('brightnessDown', { rate: 50 }), {
			up: [action('brightnessDownStop')],
		}),
		brightness: template(
			'Set Brightness',
			'$(local:brightness)%',
			'brightness',
			100,
			action('brightness', { brightness: { isExpression: true, value: '$(local:brightness)' } }),
		),
		warmWhite: button('Warm White', 'WARM\\nWHITE', 18, action('warmWhite')),
		coolWhite: button('Cool White', 'COOL\\nWHITE', 18, action('coolWhite')),
		red: colour('Red', combineRgb(255, 0, 0)),
		green: colour('Green', combineRgb(0, 255, 0)),
		blue: colour('Blue', combineRgb(0, 0, 255)),
	}
	const patterns = PATTERNS.map(({ id, label }) => {
		presets[`pattern_${id}`] = button(label, label, 14, action('pattern', { pattern: id, speed: 85 }))
		return `pattern_${id}`
	})

	return {
		presets,
		structure: [
			{ id: 'power', name: 'Power', definitions: ['powerOn', 'powerOff', 'powerToggle'] },
			{
				id: 'brightness',
				name: 'Brightness',
				definitions: [
					{ id: 'fade', name: 'Fade', type: 'simple', presets: ['brightnessUp', 'brightnessDown'] },
					{
						id: 'level',
						name: 'Level',
						type: 'template',
						presetId: 'brightness',
						templateVariableName: 'brightness',
						templateValues: Array.from({ length: 10 }, (_, i) => ({ name: `${i * 10 + 10}%`, value: i * 10 + 10 })),
					},
				],
			},
			{ id: 'whites', name: 'Whites', definitions: ['warmWhite', 'coolWhite'] },
			{ id: 'colors', name: 'Colors', definitions: ['red', 'green', 'blue'] },
			{ id: 'patterns', name: 'Patterns', definitions: patterns },
		],
	}
}
