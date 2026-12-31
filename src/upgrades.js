const NUMBER_OPTIONS = ['rate', 'red', 'green', 'blue', 'speed']

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: numbers were text, which could contain variables
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (config) {
			config.interval = Math.max(0, parseInt(config.interval) || 0)
			result.updatedConfig = config
		}
		for (const action of actions) {
			for (const id of NUMBER_OPTIONS) {
				const option = action.options[id]
				if (typeof option?.value !== 'string' || option.isExpression) continue
				const number = parseInt(option.value)
				if (!Number.isNaN(number)) option.value = number
				else if (option.value.includes('$(')) option.isExpression = true
			}
			result.updatedActions.push(action)
		}
		return result
	},
]
