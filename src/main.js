import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { Bulb } from './bulb.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { VARIABLES, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class BulbInstance extends InstanceBase {
	/** @type {Bulb | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions(VARIABLES)
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Bulb(
			{ host: config.host, interval: config.interval ?? 0 },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onState: () => {
					this.setVariableValues(getVariableValues(this.device))
					this.checkFeedbacks('powerState')
				},
			},
		)
		this.checkAllFeedbacks()
		void this.device.refresh()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
