import { DEFAULT_COLOUR } from './bulb.js'
import { toNumber, toRgb } from './colours.js'
import { PATTERNS } from './patterns.js'

export function getActions(instance) {
	const simple = (name, run) => ({ name, options: [], callback: () => instance.device && run(instance.device) })
	const number = (id, label, initial, min, max) => ({ type: 'number', id, label, default: initial, min, max })
	const channel = (id, label) => number(id, `${label} (0 - 255)`, DEFAULT_COLOUR[id], 0, 255)
	const fade = (name, label, direction) => ({
		name,
		options: [number('rate', label, 500, 10, 60_000)],
		callback: ({ options }) => instance.device?.startFade(direction, options.rate),
	})
	return {
		powerOn: simple('Power On', (bulb) => bulb.setPower(true)),
		powerOff: simple('Power Off', (bulb) => bulb.setPower(false)),
		powerToggle: simple('Power Toggle', (bulb) => bulb.setPower('toggle')),
		brightness: {
			name: 'Set Brightness',
			options: [{ ...number('brightness', 'Brightness', 100, 0, 100), range: true }],
			callback: ({ options }) => instance.device?.setBrightness(options.brightness),
		},
		brightnessUp: fade('Brightness Up Continuously', 'Time between steps (ms)', 1),
		brightnessUpStop: simple('Brightness Up Stop', (bulb) => bulb.stopFade()),
		brightnessDown: fade('Brightness Down Continuously', 'Time between steps (ms)', -1),
		brightnessDownStop: simple('Brightness Down Stop', (bulb) => bulb.stopFade()),
		warmWhite: simple('Set to Warm White', (bulb) => bulb.setWhites(255, 0)),
		coolWhite: simple('Set to Cool White', (bulb) => bulb.setWhites(0, 255)),
		colorPicker: {
			name: 'Set To Color by Picker',
			options: [{ type: 'colorpicker', id: 'color', label: 'Color', default: toNumber(DEFAULT_COLOUR) }],
			callback: ({ options }) => instance.device?.setColour(toRgb(options.color)),
		},
		colorRgb: {
			name: 'Set To Color by Red, Green, Blue',
			options: [channel('red', 'Red'), channel('green', 'Green'), channel('blue', 'Blue')],
			callback: ({ options }) => instance.device?.setColour(options),
		},
		pattern: {
			name: 'Set Pattern',
			options: [
				{ type: 'dropdown', id: 'pattern', label: 'Pattern', default: PATTERNS[0].id, choices: PATTERNS },
				number('speed', 'Speed (0 - 100)', 85, 0, 100),
			],
			callback: ({ options }) => instance.device?.setPattern(options.pattern, options.speed),
		},
	}
}
