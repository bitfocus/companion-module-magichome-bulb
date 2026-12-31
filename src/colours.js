/** @param {number} colour as 0xrrggbb */
export const toRgb = (colour) => ({ red: (colour >> 16) & 0xff, green: (colour >> 8) & 0xff, blue: colour & 0xff })

export const toNumber = ({ red, green, blue }) => (red << 16) | (green << 8) | blue
