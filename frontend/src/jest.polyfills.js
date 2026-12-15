// react-router needs TextEncoder, which jsdom does not provide.
const { TextEncoder, TextDecoder } = require('util')
Object.assign(global, { TextEncoder, TextDecoder })
