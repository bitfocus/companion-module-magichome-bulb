# Magic Home bulbs

Controls bulbs and LED controllers that work with the Magic Home app, over the local network.

## Configuration

- **Address**: the IP address or hostname of the bulb.
- **Update interval**: how often to ask the bulb for its state, in milliseconds. Set this if the bulb is also controlled from somewhere else. With 0, the module only asks after connecting and after each action.

## Actions

- **Power On**, **Power Off** and **Power Toggle**
- **Set Brightness**
- **Brightness Up Continuously** and **Brightness Down Continuously**, with their **Stop** actions. Use the stop action when the button is released.
- **Set to Warm White** and **Set to Cool White**
- **Set To Color by Picker** and **Set To Color by Red, Green, Blue**
- **Set Pattern**

## Feedbacks

- **Bulb is on or off**

## Variables

- `power_state`, `brightness` and `bulb_type`
- `color_rgb`, `color_hex` and `color_decimal`
- `warm_white` and `cold_white`
- `pattern` and `pattern_speed`
