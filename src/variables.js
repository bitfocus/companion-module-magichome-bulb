import { toNumber } from './colours.js'
import { PATTERNS } from './patterns.js'

const WHITE = { red: 255, green: 255, blue: 255 }

export const VARIABLES = {
	bulb_type: { name: 'Bulb Type' },
	power_state: { name: 'Power State' },
	color_rgb: { name: 'Current Color RGB' },
	color_hex: { name: 'Current Color Hex' },
	color_decimal: { name: 'Current Color Decimal' },
	warm_white: { name: 'Warm White Level' },
	cold_white: { name: 'Cold White Level' },
	pattern: { name: 'Current Pattern' },
	pattern_speed: { name: 'Current Pattern Speed' },
	brightness: { name: 'Brightness' },
}

/** @param {import('./bulb.js').Bulb} bulb */
export function getVariableValues({ state, brightness }) {
	if (!state) return { brightness }
	const { type, on, color, warm_white: warm, cold_white: cold = 0, speed } = state
	const shown = warm || cold ? WHITE : color
	const pattern = PATTERNS.find(({ id }) => id === state.pattern)
	return {
		bulb_type: type,
		power_state: on ? 'On' : 'Off',
		color_rgb: `${shown.red},${shown.green},${shown.blue}`,
		color_hex: `#${toNumber(shown).toString(16).padStart(6, '0')}`,
		color_decimal: toNumber(shown),
		warm_white: warm,
		cold_white: cold,
		pattern: pattern?.label ?? '',
		pattern_speed: pattern ? Math.round(speed) : '',
		brightness,
	}
}
