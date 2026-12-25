/** When a content goes out: as soon as possible, or at a WIB time ("YYYY-MM-DDTHH:MM", what a datetime-local input shows) */
export type PublishTime = { later: boolean; at: string }

const wibInputValue = (at: Date) => new Date(at.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16)

/** Starts as "now", with one hour from now filled in for when a time is chosen */
export const defaultPublishTime = (): PublishTime => ({ later: false, at: wibInputValue(new Date(Date.now() + 60 * 60 * 1000)) })

/** null = as soon as possible */
export const publishTimeIso = ({ later, at }: PublishTime) => (later ? new Date(`${at}:00+07:00`).toISOString() : null)
