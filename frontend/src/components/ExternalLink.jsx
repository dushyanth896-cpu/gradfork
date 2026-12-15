// Shows a "Visit" link only when the saved text is a real http/https address.
// (It also stops "javascript:" links, which would be an XSS risk.)
function ExternalLink({ url }) {
  if (url && /^https?:\/\//i.test(url)) {
    return (
      <a href={url} target="_blank" rel="noreferrer noopener">
        Visit
      </a>
    )
  }
  return <span>-</span>
}

export default ExternalLink
