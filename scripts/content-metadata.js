function contentMetadata(content, prefix, nextId, changed) {
  if (!changed) return { content_version: content.content_version }
  const parts = content.content_version.split('.').map(Number)
  parts[2]++
  return {
    content_version: parts.join('.'),
    ...(content.edition === undefined ? {} : {
      edition: content.edition + 1,
      next_ids: { ...content.next_ids, [prefix]: nextId }
    })
  }
}

module.exports = { contentMetadata }
