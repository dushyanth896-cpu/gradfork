// Builds a fake JWT. The browser only reads the "exp" time from it (the server checks the signature).
export function fakeToken(expSeconds) {
  const exp = expSeconds ?? Math.floor(Date.now() / 1000) + 3600
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  return part({ alg: 'HS256' }) + '.' + part({ sub: '1', exp: exp }) + '.sig'
}
