import { InstanceStatus } from '@companion-module/base'
import magicHome from 'magic-home'

const ANSWER_TIMEOUT = 5000
const RETRY_INTERVAL = 5000
const FADE_STEP = 5

export const DEFAULT_COLOUR = { red: 255, green: 213, blue: 2 }

/**
 * @typedef {object} BulbState as reported by the magic-home library
 * @property {number} type
 * @property {boolean} on
 * @property {string} [pattern]
 * @property {number} [speed]
 * @property {{ red: number, green: number, blue: number }} color
 * @property {number} warm_white
 * @property {number} [cold_white]
 */

export class Bulb {
	/** @type {BulbState | undefined} */
	state
	/** @type {number | undefined} in percent */
	brightness

	#control
	/** The last color that wasn't black, so that the brightness can come back from 0 */
	#colour = DEFAULT_COLOUR
	#events
	#interval
	#refreshing = false
	#destroyed = false
	#timer
	#fade

	/**
	 * @param {{ host: string, interval: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onState: Function }} events
	 */
	constructor({ host, interval }, events) {
		this.#events = events
		this.#interval = interval
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the bulb')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#control = new magicHome.Control(host, { cold_white_support: true })
	}

	destroy() {
		this.#destroyed = true
		clearTimeout(this.#timer)
		clearInterval(this.#fade)
	}

	/** Asks for the state, and keeps doing so if there is an update interval or the bulb doesn't answer */
	async refresh() {
		if (!this.#control || this.#refreshing || this.#destroyed) return
		this.#refreshing = true
		clearTimeout(this.#timer)
		const fail = (message) => !this.#destroyed && this.#events.onStatus(InstanceStatus.ConnectionFailure, message)
		const slow = setTimeout(() => fail('The bulb does not answer'), ANSWER_TIMEOUT)
		let next = this.#interval
		try {
			const state = await this.#control.queryState()
			if (this.#destroyed) return
			this.#events.onStatus(InstanceStatus.Ok)
			// The brightness is ahead of the bulb while fading
			if (!this.#fade) {
				this.state = state
				if (Object.values(state.color).some(Boolean)) this.#colour = state.color
				this.brightness = brightnessOf(state)
				this.#events.onState()
			}
		} catch (err) {
			fail(err.message)
			next = Math.max(next, RETRY_INTERVAL)
		} finally {
			clearTimeout(slow)
			this.#refreshing = false
		}
		if (next && !this.#destroyed) this.#timer = setTimeout(() => this.refresh(), next)
	}

	/** @param {boolean | 'toggle'} power */
	setPower(power) {
		const on = power === 'toggle' ? !(this.state?.on ?? true) : power
		if (this.state) this.state.on = on
		return this.#run((control) => control.setPower(on))
	}

	setColour({ red, green, blue }) {
		return this.#run((control) => control.setColor(red, green, blue))
	}

	setWhites(warm, cold) {
		return this.#run((control) => control.setWhites(warm, cold))
	}

	setPattern(pattern, speed) {
		return this.#run((control) => control.setPattern(pattern, speed))
	}

	/** @param {number} percent */
	setBrightness(percent) {
		const { warm_white: warm, cold_white: cold } = this.state ?? {}
		const level = Math.round((percent / 100) * 255)
		return this.#run((control) => {
			if (warm) return control.setWhites(level, 0)
			if (cold) return control.setWhites(0, level)
			return control.setColorWithBrightness(this.#colour.red, this.#colour.green, this.#colour.blue, percent)
		})
	}

	/**
	 * Changes the brightness step by step until it is stopped or reaches the end
	 * @param {1 | -1} direction
	 * @param {number} rate in ms
	 */
	startFade(direction, rate) {
		clearInterval(this.#fade)
		this.#fade = setInterval(() => {
			const brightness = (this.brightness ?? 100) + direction * FADE_STEP
			if (brightness < 0 || brightness > 100) {
				this.stopFade()
				return
			}
			this.brightness = brightness
			this.#events.onState()
			void this.setBrightness(brightness)
		}, rate)
	}

	stopFade() {
		clearInterval(this.#fade)
		this.#fade = undefined
		void this.refresh()
	}

	async #run(command) {
		if (!this.#control) return
		try {
			await command(this.#control)
		} catch (err) {
			// Some bulbs carry out commands without confirming them
			if (!this.#destroyed) this.#events.onLog('debug', `Command failed: ${err.message}`)
		}
		if (!this.#fade) await this.refresh()
	}
}

/** @param {BulbState} state */
export function brightnessOf({ color, warm_white: warm, cold_white: cold }) {
	const { red, green, blue } = color
	const level = warm || cold || Math.max(red, green, blue) + Math.min(red, green, blue)
	return Math.min(100, Math.round((level / 255) * 100))
}
