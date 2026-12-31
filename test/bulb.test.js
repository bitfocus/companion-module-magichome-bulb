import assert from 'node:assert/strict'
import { test } from 'node:test'
import { brightnessOf } from '../src/bulb.js'
import { UpgradeScripts } from '../src/upgrades.js'
import { getVariableValues } from '../src/variables.js'

test('shows the state of the bulb', () => {
	const state = { type: 51, on: true, color: { red: 10, green: 200, blue: 30 }, warm_white: 0, cold_white: 0 }
	const values = getVariableValues({ state, brightness: brightnessOf(state) })
	assert.equal(values.color_hex, '#0ac81e')
	assert.equal(values.brightness, 82)
	assert.equal(brightnessOf({ ...state, warm_white: 128 }), 50)
})

test('text options become numbers or expressions', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const actions = [{ actionId: 'colorRgb', options: { red: value('12'), green: value('$(custom:g)'), blue: value(3) } }]
	const { updatedActions } = UpgradeScripts[0]({ currentConfig: {} }, { config: null, actions })
	assert.deepEqual(updatedActions[0].options, {
		red: value(12),
		green: { isExpression: true, value: '$(custom:g)' },
		blue: value(3),
	})
})
